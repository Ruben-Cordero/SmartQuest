import { Buffer } from 'node:buffer';
import {
  closeSync,
  existsSync,
  fsyncSync,
  openSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

const baseUrl = 'https://backend-virtu.onrender.com/api';
const data = new URL('../docs/contenidos-sprint-2/', import.meta.url);
const log = new URL('./carga-preguntas-t31.log', data);
const lock = new URL('./carga-preguntas-t31.lock', data);
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const readData = (file) => readJson(new URL(file, data));
const { lecciones } = readData('identificadores-virtu.json').unidad1;
const scope = [
  ['02-frequency-adverbs', 150001, 2],
  ['03-past-simple-regular-verbs', 150002, 1],
  ['04-irregular-verbs-in-the-past', 150003, 1],
];

const hasKeys = (value, keys) =>
  value && Object.keys(value).sort().join(',') === keys.sort().join(',');
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

function loadPlan() {
  return scope.flatMap(([folder, quizId, firstOrder]) => {
    const lesson = lecciones.find((item) => item.carpeta === folder);
    if (lesson?.cuestionarioId !== quizId)
      throw new Error('El ID local del cuestionario no coincide.');
    return Array.from({ length: 6 - firstOrder }, (_, index) => {
      const order = firstOrder + index;
      const file = `unidad-1/${folder}/cuestionario/pregunta-0${order}.json`;
      const body = readData(file);
      const validOption = (option) =>
        hasKeys(option, ['texto', 'esCorrecta', 'explicacion']) &&
        hasText(option.texto) &&
        typeof option.esCorrecta === 'boolean' &&
        hasText(option.explicacion);
      if (
        !hasKeys(body, ['enunciado', 'orden', 'opciones']) ||
        !hasText(body.enunciado) ||
        body.orden !== order ||
        !Array.isArray(body.opciones) ||
        body.opciones.length !== 4 ||
        !body.opciones.every(validOption) ||
        body.opciones.filter((option) => option.esCorrecta).length !== 1 ||
        new Set(body.opciones.map((option) => option.texto.trim())).size !== 4
      ) {
        throw new Error(`Cuerpo inválido: ${file}`);
      }
      return { quizId, order, file, body };
    });
  });
}

function readJournal() {
  if (!existsSync(log)) return new Map();
  const entries = readFileSync(log, 'utf8').split('\n').filter(Boolean).map(JSON.parse);
  return new Map(entries.map((entry) => [`${entry.cuestionarioId}/${entry.orden}`, entry]));
}

function record(entry) {
  const fd = openSync(log, 'a');
  try {
    writeFileSync(fd, `${JSON.stringify({ fecha: new Date().toISOString(), ...entry })}\n`);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

function isJwt(token) {
  if (!/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+){2}$/.test(token)) return false;
  try {
    const [header, payload] = token
      .split('.')
      .slice(0, 2)
      .map((segment) => JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')));
    return (
      hasText(header?.alg) && payload && typeof payload === 'object' && !Array.isArray(payload)
    );
  } catch {
    return false;
  }
}

async function readToken() {
  const silent = new Writable({
    write(_chunk, _encoding, done) {
      done();
    },
  });
  const prompt = createInterface({ input: process.stdin, output: silent, terminal: true });
  process.stdout.write('Token Bearer de Swagger (entrada oculta): ');
  try {
    const value = (await prompt.question('')).trim().replace(/^Bearer\s+/i, '');
    if (!isJwt(value)) {
      throw new Error('Token inválido. Pega un solo JWT de Swagger, sin comillas.');
    }
    return value;
  } finally {
    prompt.close();
    process.stdout.write('\n');
  }
}

function extractId(payload) {
  const question = payload?.data ?? payload;
  const id = question?.preguntaId ?? question?.id;
  const number = typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : id;
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

async function createQuestion({ quizId, order, body }, token) {
  const entry = { cuestionarioId: quizId, orden: order };
  record({ ...entry, estado: 'envio-iniciado' });
  let response;
  try {
    response = await fetch(`${baseUrl}/admin/cuestionarios/${quizId}/preguntas`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(60000),
    });
  } catch {
    record({ ...entry, estado: 'sin-respuesta' });
    throw new Error(
      `Sin respuesta HTTP para ${quizId}/${order}. Verifica Virtu antes de reintentar.`,
    );
  }

  const preguntaId = response.ok ? extractId(await response.json().catch(() => null)) : null;
  const estado = response.ok ? 'respuesta-exitosa' : 'error-http';
  record({ ...entry, estado, http: response.status, preguntaId });
  console.log(`${quizId}/${order}: HTTP ${response.status}; ID ${preguntaId ?? 'no identificado'}`);
  if (!response.ok || preguntaId === null) {
    throw new Error(`Carga detenida en ${quizId}/${order}. Comprueba el resultado en Swagger.`);
  }
}

function needsReconciliation(entry) {
  return (
    entry &&
    entry.estado !== 'ausencia-verificada' &&
    (entry.estado !== 'respuesta-exitosa' || !entry.preguntaId)
  );
}

async function reconcileAbsent(plan, quizArg, orderArg) {
  const operation = plan.find(
    ({ quizId, order }) => String(quizId) === quizArg && String(order) === orderArg,
  );
  if (!operation) throw new Error('La operación indicada está fuera del plan de carga.');
  if (!process.stdin.isTTY) throw new Error('La conciliación requiere una terminal interactiva.');
  const { quizId, order } = operation;
  const lockFd = openSync(lock, 'wx');
  try {
    if (!needsReconciliation(readJournal().get(`${quizId}/${order}`))) {
      throw new Error('La operación indicada no tiene un envío pendiente de conciliación.');
    }
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    try {
      const phrase = `AUSENTE ${quizId}/${order}`;
      const answer = await prompt.question(
        `Solo tras comprobar en Virtu que el orden está libre y la pregunta no existe, escribe ${phrase}: `,
      );
      if (answer.trim() !== phrase) return;
      record({
        cuestionarioId: quizId,
        orden: order,
        estado: 'ausencia-verificada',
        fuente: 'confirmacion-manual',
      });
      console.log(
        'Conciliación registrada. Ejecuta de nuevo la vista previa para revisar las operaciones pendientes.',
      );
    } finally {
      prompt.close();
    }
  } finally {
    closeSync(lockFd);
    unlinkSync(lock);
  }
}

async function run() {
  const args = process.argv.slice(2);
  const plan = loadPlan();
  if (args.length === 3 && args[0] === '--conciliar-ausencia') {
    return reconcileAbsent(plan, args[1], args[2]);
  }
  if (args.length && (args.length !== 1 || args[0] !== '--vista-previa')) {
    throw new Error('Opciones válidas: --vista-previa o --conciliar-ausencia ID ORDEN');
  }
  const journal = readJournal();
  const pending = plan.filter(({ quizId, order }) => {
    const entry = journal.get(`${quizId}/${order}`);
    return !entry || entry.estado === 'ausencia-verificada';
  });
  console.table(
    plan.map(({ quizId, order, file }) => ({
      cuestionarioId: quizId,
      orden: order,
      archivo: file,
      estado: journal.get(`${quizId}/${order}`)?.estado ?? 'pendiente',
    })),
  );
  if (args.length) return;
  if ([...journal.values()].some(needsReconciliation)) {
    throw new Error(
      'El registro tiene un envío sin conciliar. Revisa Virtu antes de volver a ejecutar.',
    );
  }
  if (pending.length === 0) return;
  if (!process.stdin.isTTY)
    throw new Error('Ejecuta el script en una terminal interactiva de PowerShell.');

  const lockFd = openSync(lock, 'wx');
  try {
    if (JSON.stringify([...journal]) !== JSON.stringify([...readJournal()])) {
      throw new Error('El registro cambió después de la vista previa. Vuelve a ejecutarla.');
    }
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    try {
      const verified = await prompt.question(
        'Revisa en Swagger que cada orden pendiente esté libre. Escribe ORDENES LIBRES para confirmarlo: ',
      );
      if (verified.trim() !== 'ORDENES LIBRES') return;
      const phrase = `CARGAR ${pending.length}`;
      const approved = await prompt.question(
        `Si los contenidos están aprobados, escribe ${phrase} para autorizar los POST: `,
      );
      if (approved.trim() !== phrase) return;
    } finally {
      prompt.close();
    }
    const token = await readToken();
    for (const operation of pending) await createQuestion(operation, token);
  } finally {
    closeSync(lockFd);
    unlinkSync(lock);
  }
}

try {
  await run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

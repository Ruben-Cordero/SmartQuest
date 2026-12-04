import { translateApiMessage } from '../apiMessages';

describe('translateApiMessage', () => {
  it('traduce los mensajes conocidos de la API', () => {
    expect(translateApiMessage('Credenciales inválidas', 401)).toBe(
      'Incorrect username or password.',
    );
  });

  it('si no conoce el mensaje usa el texto del código HTTP', () => {
    expect(translateApiMessage('Algo nuevo', 404)).toBe(
      'We could not find what you were looking for.',
    );
    expect(translateApiMessage(undefined, 503)).toBe(
      'Something went wrong on the server. Please try again later.',
    );
  });

  it('nunca devuelve el texto original en español', () => {
    expect(translateApiMessage('Algo nuevo', 418)).toBeNull();
  });
});

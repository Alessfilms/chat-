import { Redirect } from 'expo-router';

/** Qualquer endereço desconhecido volta para o início (splash decide o destino). */
export default function NotFound() {
  return <Redirect href="/" />;
}

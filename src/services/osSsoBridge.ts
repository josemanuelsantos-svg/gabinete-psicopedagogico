export interface OsSsoUser {
  email: string;
  name: string;
  role: 'direccion' | 'coordinacion_ei' | 'coordinacion_ep' | 'orientacion' | 'secretaria' | 'docente';
  teacherId: string | null;
  stage: string;
}

const OS_VERIFY_URL =
  import.meta.env.VITE_OS_SSO_VERIFY_URL ||
  'https://portal-san-buenaventura.vercel.app/api/sso/verify';

export async function consumeOrientacionSsoTicket(): Promise<OsSsoUser | null> {
  if (typeof window === 'undefined') return null;

  const url = new URL(window.location.href);
  const ticket = url.searchParams.get('os_ticket');
  if (!ticket) return null;

  // Remove one-time ticket from browser URL immediately
  url.searchParams.delete('os_ticket');
  window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);

  try {
    const res = await fetch(OS_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket, targetApp: 'orientacion' }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.valid || !data?.user?.email) return null;
    return data.user as OsSsoUser;
  } catch {
    return null;
  }
}

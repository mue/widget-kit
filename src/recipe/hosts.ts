const NAME = /^(?=.{4,253}$)([a-z\d]([a-z\d-]{0,61}[a-z\d])?\.)+(xn--[a-z\d-]{2,59}|[a-z]{2,63})$/;
const NUMBERS = /\d{1,3}([.-])\d{1,3}\1\d{1,3}\1\d{1,3}/;

const LOCAL_ENDINGS = [
  'local',
  'localhost',
  'localdomain',
  'internal',
  'intranet',
  'private',
  'lan',
  'home',
  'corp',
  'arpa',
  'test',
  'invalid',
  'onion',
];

const LOCAL_SERVICES = ['nip.io', 'sslip.io', 'xip.io', 'localtest.me', 'lvh.me', 'vcap.me'];

export function isPublicHost(host: string) {
  return (
    NAME.test(host) &&
    !NUMBERS.test(host) &&
    !LOCAL_ENDINGS.includes(host.split('.').at(-1)!) &&
    !LOCAL_SERVICES.some((service) => host === service || host.endsWith(`.${service}`))
  );
}

export function publicHostOf(address: string) {
  if (!URL.canParse(address)) {
    return undefined;
  }

  const { protocol, username, password, port, hostname } = new URL(address);
  const isPlain = protocol === 'https:' && !username && !password && !port;

  return isPlain && isPublicHost(hostname) ? hostname : undefined;
}

export function publicSiteOf(address: string) {
  if (!URL.canParse(address)) {
    return undefined;
  }

  const { protocol, username, password, hostname } = new URL(address);
  const isWeb = protocol === 'https:' || protocol === 'http:';

  return isWeb && !username && !password && isPublicHost(hostname) ? hostname : undefined;
}

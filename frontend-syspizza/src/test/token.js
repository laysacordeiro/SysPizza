// Monta um JWT falso só com o "exp" (o frontend não confere a assinatura)
export function fakeToken(expMs) {
  const encode = value => btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${encode({ alg: 'HS256' })}.${encode({ sub: '11111111111', exp: Math.floor(expMs / 1000) })}.assinatura`;
}

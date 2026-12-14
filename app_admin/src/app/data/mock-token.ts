// A fake token for component tests. It is shaped like a real one but not signed,
// so the server would reject it.
export const mockToken = (secondsLeft = 3600, role = 'admin') => {
  const exp = Math.floor(Date.now() / 1000) + secondsLeft;
  return `header.${btoa(JSON.stringify({ email: 'tester@example.com', name: 'Tester', role, exp }))}.signature`;
};

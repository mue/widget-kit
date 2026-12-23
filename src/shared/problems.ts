export type Problem = { path: string; message: string; level: 'error' | 'warning' };

export type Report = {
  error: (path: string, message: string) => void;
  warn: (path: string, message: string) => void;
};

const MOST_PROBLEMS = 100;

export function createReport() {
  const problems: Problem[] = [];

  const add = (level: Problem['level']) => (path: string, message: string) => {
    if (problems.length < MOST_PROBLEMS) {
      problems.push({ path: path.slice(0, 200), message: message.slice(0, 500), level });
    }
  };

  const report: Report = { error: add('error'), warn: add('warning') };

  return { problems, report };
}

export const hasErrors = (problems: Problem[]) => problems.some(({ level }) => level === 'error');

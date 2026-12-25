/** One animation loop for all shaders on the page. It runs only while one of them needs it. */
type Task = (now: number) => void;
const tasks = new Set<Task>();
let handle = 0;

const run = (now: number) => {
  handle = tasks.size ? requestAnimationFrame(run) : 0;
  tasks.forEach((task) => task(now));
};

export function addTask(task: Task): () => void {
  tasks.add(task);
  if (!handle) handle = requestAnimationFrame(run);
  return () => { tasks.delete(task); };
}

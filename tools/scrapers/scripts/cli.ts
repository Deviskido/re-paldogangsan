export function runCli(task: () => Promise<void>) {
  task().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}

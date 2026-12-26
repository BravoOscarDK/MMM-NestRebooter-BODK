const {execFileSync} = require("node:child_process");
const run = (bin, ...args) => execFileSync(bin, args, {stdio:"inherit"});
const python = process.env.PYTHON || (process.platform === "win32" ? "py" : "python3");
if (process.argv[2] === "test") {
  run(python, "-m", "unittest", "discover", "-s", "test");
} else if (process.platform === "linux") {
  run(python, "-m", "venv", ".venv");
  run(".venv/bin/python", "-m", "pip", "install", "-r", "requirements.txt");
} else {
  console.log("Skipping Raspberry Pi setup outside Linux.");
}

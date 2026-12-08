// One cancellable sequence; the book state remains the transition authority.
export function createSequenceController() {
  let generation = 0, busy = false;
  return {
    async run(phases) {
      if (busy) return false;
      busy = true;
      const id = ++generation;
      try {
        for (const phase of phases) {
          if (id !== generation) return false;
          if (await phase() === false || id !== generation) return false;
        }
        return true;
      } finally { if (id === generation) busy = false; }
    },
    cancel() { generation++; busy = false; }
  };
}

import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Reporter, TestCase, TestResult, TestStep } from '@playwright/test/reporter';

export default class StepReporter implements Reporter {
  private readonly path = join('test-results', 'steps.jsonl');

  onBegin() {
    mkdirSync('test-results', { recursive: true });
    writeFileSync(this.path, '');
  }

  onStepEnd(test: TestCase, result: TestResult, step: TestStep) {
    if (step.category === 'test.step') {
      this.log({
        test: test.title,
        project: test.parent.project()?.name,
        worker: result.workerIndex,
        retry: result.retry,
        step: step.title,
        status: step.error ? 'failed' : 'passed',
        durationMs: step.duration,
      });
    }
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.log({
      test: test.title,
      project: test.parent.project()?.name,
      worker: result.workerIndex,
      retry: result.retry,
      status: result.status,
      durationMs: result.duration,
      annotations: result.annotations,
    });
  }

  private log(event: object) {
    appendFileSync(this.path, JSON.stringify({ time: new Date().toISOString(), ...event }) + '\n');
  }
}

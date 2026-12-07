import { z } from "zod";
// Zod's JIT compiler uses new Function(), which our Content-Security-Policy (no 'unsafe-eval') forbids. Interpreted mode is plenty fast for forms.
z.config({ jitless: true });

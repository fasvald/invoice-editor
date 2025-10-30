## Barrel Imports and Project Structure

### Temporary Decision
For now, some folder will have an `index.ts` file acting as a **barrel** — a single entry point that re-exports components, rather than containing the component code itself.
Although this pattern isn’t ideal, it helps improve **code readability** and reduces time spent configuring complex aliasing during development.

---

### Why This Approach Is Not Perfect

Relying heavily on barrel imports can negatively affect:

- **Clean architecture** – makes module boundaries less explicit.
- **Refactoring** – indirect imports can make dependency tracking more difficult.
- **TypeScript compilation speed** – unnecessary re-exports can increase the amount of code TS has to process.
- **Tree-shaking** – bundlers may have a harder time eliminating unused code.
- **Usability** – ambiguous imports can make code navigation slower in larger projects.

**Best practice:**
Have a dedicated **`publicApi.ts`** file (or equivalent) in each module that explicitly defines what should be exposed publicly.
This pattern scales well, especially in large monorepos, and in previous experience it has significantly **reduced TypeScript compilation time** by minimizing unnecessary dependency chains.
So we could write a custom script and treat a public modules as a "decorators" and automatically export it to a public folder all things with *@Public* tag as an example.

---

## Why Including File Extensions Is Better

When writing imports, it’s better to include the **full file extension** (e.g. `import { Button } from './Button.tsx'`) rather than relying on extensionless imports.

### Benefits of Explicit Extensions

- **Explicit & Clear** – No guessing which file is being imported.
- **Faster Resolution** – Build tools can resolve imports without extra lookups.
- **Better ESM Compatibility** – Node.js ESM loader requires extensions.
- **Easier Searchability** – You can quickly locate references (e.g. `grep "Button.tsx"`).
- **Future-Proof** – Aligns with the ESM standard and avoids legacy behavior.

> Using explicit file extensions ensures more predictable behavior, faster builds, and better compatibility with modern JavaScript tooling.

---

## Decisions Around Tables

There are multiple valid ways to structure and manage **tables** in React applications — ranging from fully controlled components to headless table libraries.
For **production code**, I would normally choose [TanStack Table](https://tanstack.com/table) (formerly React Table) due to its flexibility, performance, and scalability.

However, for the purpose of this task, I’ve decided to **omit integrating TanStack Table** and instead implement a simpler solution using **modal windows and edit buttons**.
This approach keeps the focus on functionality while avoiding the overhead of setting up a complex table library in a short timeframe.

---

## Migration from CRA to Vite

I migrated the project from **Create React App (CRA)** to **Vite** for several reasons:

- **Faster bundling and hot reload**
- Better **TypeScript** and **ESLint** support out of the box
- Easier configuration for **path aliases** and architectural conventions
- Overall improved developer experience and modern tooling support

As highlighted in the task description, the project should be treated like a **real production codebase**, so I also added **proper aliases** and adjusted the architecture accordingly.

## Project Structure / Architecture

I prefer using a **feature-based structure** while keeping the number of folders to a minimum.
It’s a subjective choice, but with modern IDEs and editors supporting **file nesting rules**, we can maintain a clean and intuitive hierarchy without deep folder trees.
This also allows us to enforce a consistent structure across the project via editor settings.

I’m aware of the popular [Feature-Sliced Design](https://feature-sliced.design/) methodology, which also promotes a feature-oriented architecture.
However, it feels more **atomic and layered**, focusing on building **slices and layers** with strict separation — whereas my goal here is to keep things **simpler and more pragmatic**, avoiding unnecessary complexity.

## Feature / Tech Improvements

### Login Page
- Add a proper mock authentication or implement a more reliable auth system.
- Consider separating login logic from UI for easier testing and future extension.

---

### Main Page
I believe it would be better to introduce a **dynamic, configurable table system** so users can define or customize their own table layouts.
Forcing a fixed table schema limits flexibility, though this approach introduces backend complexity — especially regarding data storage and structure.

If the backend uses **PostgreSQL** or another SQL-based system, we must carefully design how to persist such dynamic data.
In a **NoSQL** environment, this would be simpler since we could store flexible structures more easily.

**Possible improvements:**
- Add a **delete button** for each table row with proper state management (e.g., disable other actions during deletion).
- Feed all table data directly into **TanStack Table** for cleaner and more efficient rendering.
- Implement **virtual scrolling** for large datasets.
- Keep the backend as a **mirror state** of the frontend to reduce the need for Redux or global stores.
- Use **sessionStorage** (with serialization helpers) for lightweight state persistence and better UX.
- Support **request cancellation** to prevent redundant re-renders during table updates.
- Maintain **server-side pagination**, as it simplifies data flow and avoids storing massive datasets in memory.

**Filters & UX Enhancements:**
- Rework or extend the **filter logic** on the backend for more flexibility.
- From a UX perspective, add **filter tags** that users can easily remove.
- Introduce a **"Find Invoice"** or search feature for quicker navigation.

---

### Edit Page
I’ve described the reasoning behind the current implementation in code comments.
Possible improvement: add **“Next” / “Previous”** navigation buttons to traverse invoices easily while editing.

---

### Create Page
This feature feels close to production-ready.
Potential improvements:
- Preserve form **state on page refresh**.
- Possibly unify form logic between create/edit flows for maintainability.

---

### General Notes
The main challenges during development were:
- Managing **React `key` props** for dynamic form fields (especially invoice lines).
- Reducing unnecessary **re-renders** and improving performance for controlled forms.
- Writing sufficient test cases for unit-testing. What can be done next, is to cover 3 main pages as e2e functional tests using Playwright with Page Object Model pattern

Overall, the project could benefit from simplifying form logic, improving data synchronization between frontend and backend, and focusing on user experience consistency.


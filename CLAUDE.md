# Working on Graded Readers

`README.md` covers the setup, the architecture and the project structure. This file is about how to
write and refactor code here.

The standard: someone new to the project can read a file top to bottom and understand it without
comments.

## Writing code

**Structure**

- One job per module, function and component. Split a file that has several jobs; its length is a
  hint, not a rule.
- Return early instead of nesting conditions.
- Put a public function first and the helpers it calls below it, in the order they are used.
- Don't extract a tiny function that is used once, unless its name makes the caller clearer.
- No pass-through wrappers, dead code, checks for impossible cases or clever tricks.
- Look for an existing function or hook before writing one (e.g. `useInvalidateBook`).
- Don't add dependencies, layers, base classes or patterns without asking.

**Names**

- Use the words of the domain: `book`, `graded_version`, `source_level`. Avoid `data`, `result`,
  `item`, `process`, `handle`, `helper` and `utils`.
- Name constants and enums instead of repeating literal values.

**Comments**

- Write one only for a reason the code can't show, and keep it short.
- Never restate the code, narrate steps or label sections. If code needs explaining, rename or
  restructure it first.
- A docstring must say something the name and signature don't.

**Backend**

- Routes stay thin: read the input, call a function, return the response. Rules and queries live in
  their own modules (`books/library.py`, `auth/accounts.py`).
- Raise the existing error types; don't return error values or swallow exceptions. CLI commands
  raise `CommandError`.
- Type every signature. Use `Any` and bare dicts only where they can't be avoided.
- One import per line; lines up to 100 characters.
- `except TypeError, ValueError:` without parentheses is valid in Python 3.14. Leave it.

**Frontend**

- Requests and state go into hooks, markup into small components, and the parent puts them together.
  See `components/Forms/UploadBookForm/`.
- Keep a hook or component used by one feature in that feature's folder.

## Refactoring

Behavior must stay the same: API routes, schemas, status codes, error messages, the database schema,
Celery task names, CLI commands and their output, rendered markup.

1. Read the file, its callers and its tests. Run the checks to get a baseline.
2. Add tests for behavior that isn't covered, and run them against the **old** code first.
3. Fix the structure before the details. If the file is still large, nested or full of comments,
   polishing it is not enough: split it by job.
4. Run all the checks, and compare old and new: the OpenAPI schema for routes, the `--help` text and
   output for the CLI, the rendered markup and requests for components.
5. Have a new agent that hasn't seen the work review it. It only reports: behavior differences first,
   then readability. Apply what is worth it and run the checks again.
6. Commit, then start the next file. One file or topic per commit.

Also:

- Don't fix bugs along the way. List them for the user, and say which were reproduced and which come
  only from reading the code. Don't add bug lists to the repo.
- Leave code that is already clear alone. A smaller diff is better.
- Never weaken or delete a test to make it pass.
- Don't touch existing Alembic migrations or unrelated uncommitted changes.
- If behavior changed after all, say so, however small the change.

## Checks

All of them must pass before a commit. `docker-compose.dev.yml` mounts the working copy; without it
the checks run on the code from the last image build.

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml run --rm api \
  sh -c "ruff check app tests && ruff format --check app tests && pytest"

cd frontend && npm run lint && npm run build && npx prettier --check src
```

The frontend has no tests, so compare the old and new behavior of a component another way.

## Git

- Work on a branch. A push to `main` deploys to production.
- Commit and push only when asked.

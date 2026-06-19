# json2sk

Generate **SvelteKit 2 + Svelte 5** apps from a JSON config and an OpenAPI v3 spec.

## Quick start

```bash
# Install dependencies
npm install

# Build the generator
npm run build

# Notes demo (Terminal 1 — API)
make demo-api

# Notes demo (Terminal 2 — generate first time, then dev server)
make demo-generate
make demo-dev
```

## CLI

```bash
npx tsx src/cli.ts <config.json> --api <openapi.yaml> [options]
```

| Option | Description |
|--------|-------------|
| `--api <path>` | (required) Path to OpenAPI v3 spec (YAML or JSON) |
| `-o, --output <dir>` | Output directory (default: `./generated-app`) |
| `--force` | Overwrite output directory if it exists |

## Make targets

Two demo apps are defined in the `Makefile`:

### Notes app (`make demo-*`)

| Target | Port | Description |
|--------|------|-------------|
| `demo-api` | 8080 | Start mock Notes API |
| `demo-generate` | — | Generate `./example-app` |
| `demo-build` | — | Generate + install + build |
| `demo-dev` | 5173 | Start dev server |
| `demo-clean` | — | Remove `./example-app` |

### Wizard app (`make demo-wizard-*`)

| Target | Port | Description |
|--------|------|-------------|
| `demo-wizard-api` | 8081 | Start mock Wizard API |
| `demo-wizard-generate` | — | Generate `./example-wizard-app` |
| `demo-wizard-build` | — | Generate + install + build |
| `demo-wizard-dev` | 5174 | Start dev server |
| `demo-wizard-clean` | — | Remove `./example-wizard-app` |

## App config reference

The root JSON config has this shape:

```json
{
  "appName": "My App",
  "theme": {
    "primaryColor": "#6366f1",
    "fontFamily": "Inter, sans-serif"
  },
  "pages": [
    {
      "path": "/",
      "title": "Home",
      "components": [ ... ]
    }
  ]
}
```

### Supported components

All components live under `src/components/`. There are two categories:

#### Page-level components (referenced in JSON config by `type`)

| Component | `type` | Fields | Description |
|-----------|--------|--------|-------------|
| **Form** | `"form"` | `endpointOperationId`, `fields[]`, `method?` (`"create"` \| `"update"`) | Single-form page with input fields, submits to an API endpoint |
| **List** | `"list"` | `endpointOperationId`, `searchField?`, `itemClickPage?` | Displays API results as card list items with optional search |
| **Table** | `"table"` | `endpointOperationId`, `columns[]`, `searchField?`, `itemClickPage?` | Sortable data table with column headers and optional row click navigation |
| **Detail** | `"detail"` | `endpointOperationId`, `paramField`, `fields[]` | Displays a single record in a read-only view, keyed by a URL parameter |
| **Wizard** | `"wizard"` | `endpointOperationId`, `steps[]` | Multi-step form with progress indicator, back/next navigation, and submission modal |
| **Button** | `"button"` | `label`, `endpointOperationId` | Standalone action button that calls an API endpoint |

#### Primitive components (used inside forms and wizards)

Rendered automatically based on the field's `type` property. Not referenced directly in JSON config.

| Component | Triggered by | Description |
|-----------|-------------|-------------|
| **Input** | `"text"`, `"number"`, `"email"` | Single-line text input with label, placeholder, and error state |
| **Textarea** | `"textarea"` | Multi-line text input with label and placeholder |
| **Select** | `"select"` | Dropdown selector with options and label |
| **Checkbox** | `"checkbox"` | Checkbox toggle with label |
| **Modal** | (internal) | Overlay dialog for confirmation messages (used by Wizard on submit) |

Each field supports: `name`, `label`, `placeholder`, `required`, and (for select) `options: [{ label, value }]`.

#### Field type reference

| `type` in JSON | Rendered component |
|----------------|--------------------|
| `"text"` | Input |
| `"textarea"` | Textarea |
| `"number"` | Input |
| `"email"` | Input |
| `"select"` | Select |
| `"checkbox"` | Checkbox |

---

## Examples

### Notes app (`examples/app.json` + `examples/openapi.yaml`)

A simple note-taking app with a form to create notes and a list to display them.

<img width="581" height="804" alt="notes" src="https://github.com/user-attachments/assets/3099d2ea-1b0e-4d73-83c6-9d02ea0008a3" />


**app.json:**

```json
{
  "appName": "Semantic Notes App",
  "theme": {
    "primaryColor": "#6366f1",
    "fontFamily": "Inter, sans-serif"
  },
  "pages": [
    {
      "path": "/",
      "title": "Notes",
      "components": [
        {
          "type": "form",
          "fields": [
            {
              "type": "textarea",
              "name": "body",
              "placeholder": "Type your note here..."
            }
          ],
          "endpointOperationId": "createNote"
        },
        {
          "type": "list",
          "endpointOperationId": "getNotes"
        }
      ]
    }
  ]
}
```

**openapi.yaml:**

```yaml
openapi: 3.0.0
info:
  title: Notes API
  version: 1.0.0
servers:
  - url: http://localhost:8080/api
paths:
  /notes:
    get:
      operationId: getNotes
      summary: Get all notes
      parameters:
        - name: search
          in: query
          schema:
            type: string
          required: false
      responses:
        "200":
          description: A list of notes
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Note"
    post:
      operationId: createNote
      summary: Create a new note
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/CreateNoteRequest"
      responses:
        "201":
          description: The created note
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Note"
    delete:
      operationId: deleteAllNotes
      summary: Delete all notes
      responses:
        "204":
          description: All notes deleted
components:
  schemas:
    Note:
      type: object
      properties:
        id:
          type: integer
        body:
          type: string
        createdAt:
          type: string
          format: date-time
    CreateNoteRequest:
      type: object
      properties:
        body:
          type: string
```

**Generate:**

```bash
make demo-generate
# or directly:
npx tsx src/cli.ts examples/app.json --api examples/openapi.yaml --output ./example-app --force
cd example-app && npm install && npm run dev
```

**Start the mock API (separate terminal):**

```bash
make demo-api
# or: npx tsx examples/mock-server.ts
```

---

### Wizard app (`examples/app-wizard.json` + `examples/openapi-wizard.yaml`)

<img width="552" height="814" alt="wzrd" src="https://github.com/user-attachments/assets/982861a0-95be-46a5-90c5-68c8da881e2a" />


A multi-step registration wizard with personal info, details, and contact steps.

**app-wizard.json:**

```json
{
  "appName": "Wizard App",
  "theme": {
    "primaryColor": "#6366f1",
    "fontFamily": "Inter, sans-serif"
  },
  "pages": [
    {
      "path": "/",
      "title": "Registration Wizard",
      "components": [
        {
          "type": "wizard",
          "endpointOperationId": "submitWizard",
          "steps": [
            {
              "title": "Personal Info",
              "fields": [
                { "type": "text", "name": "name", "label": "Name", "required": true },
                { "type": "text", "name": "surname", "label": "Surname", "required": true },
                {
                  "type": "select",
                  "name": "city",
                  "label": "City",
                  "required": true,
                  "options": [
                    { "label": "Moscow", "value": "Moscow" },
                    { "label": "Saint Petersburg", "value": "Saint Petersburg" },
                    { "label": "Novosibirsk", "value": "Novosibirsk" }
                  ]
                }
              ]
            },
            {
              "title": "Details",
              "fields": [
                { "type": "number", "name": "age", "label": "Age", "required": true },
                { "type": "textarea", "name": "hobbies", "label": "Hobbies" }
              ]
            },
            {
              "title": "Contact",
              "fields": [
                { "type": "email", "name": "email", "label": "Email", "required": true },
                { "type": "text", "name": "phone", "label": "Phone" },
                { "type": "text", "name": "address", "label": "Address" }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

**openapi-wizard.yaml:**

```yaml
openapi: 3.0.0
info:
  title: Wizard API
  version: 1.0.0
servers:
  - url: http://localhost:8081/api
paths:
  /wizard/submit:
    post:
      operationId: submitWizard
      summary: Submit wizard form
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                name:
                  type: string
                surname:
                  type: string
                city:
                  type: string
                age:
                  type: number
                hobbies:
                  type: string
                email:
                  type: string
                phone:
                  type: string
                address:
                  type: string
      responses:
        "200":
          description: Form submitted
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  data:
                    type: object
```

**Generate:**

```bash
make demo-wizard-generate
# or directly:
npx tsx src/cli.ts examples/app-wizard.json --api examples/openapi-wizard.yaml --output ./example-wizard-app --force
cd example-wizard-app && npm install && npm run dev
```

**Start the mock API (separate terminal):**

```bash
make demo-wizard-api
# or: npx tsx examples/mock-server-wizard.ts
```

---

### Complex app (`examples/app-complex.json`)

Demonstrates a multi-page app with table + detail views:

```bash
npx tsx src/cli.ts examples/app-complex.json --api examples/openapi.yaml --output ./example-complex-app --force
```

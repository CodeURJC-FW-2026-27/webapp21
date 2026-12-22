# Ensaya — Exam Simulation Platform

## Table of Contents

* [Practice 1: Web Page Layout with HTML and CSS](#practice-1-web-page-layout-with-html-and-css)
* [Practice 2: Server-Side Web Application with Node.js](#practice-2-server-side-web-application-with-nodejs)
  * [Execution Instructions](#execution-instructions)
  * [File Description](#file-description)
  * [Demo Video](#demo-video)
  * [Team Participation](#team-participation-1)
* [Practice 3: Improving User Experience with JavaScript](#practice-3-improving-user-experience-with-javascript)
  * [Execution Instructions](#execution-instructions-1)
  * [File Description](#file-description-1)
  * [Demo Video](#demo-video-1)
  * [Team Participation](#team-participation-2)

---

## Development Team

| Names| URJC Email | GitHub Account |
| :--- | :--- | :--- |
| **Irene Ramos Martínez-Campos** | `i.ramosm.2023@alumnos.urjc.es` | [@irenermc](https://github.com/irenermc) |
| **Antonio Manuel Machuca Hortelano** | `am.machuca.2023@alumnos.urjc.es` | [@antoniomachuca](https://github.com/antoniomachuca) |
| **David Sebastián Sticea Covaciu** | `ds.sticea.2023@alumnos.urjc.es` | [@David-2885](https://github.com/David-2885) |

---

## Team Coordination

* **Public Trello Board:** [https://trello.com/b/3T1RV9Hp](https://trello.com/b/3T1RV9Hp)  
  

---

## Functionality

**Ensaya** is a collaborative web platform designed by and for Software Engineering students at Universidad Rey Juan Carlos (URJC). The application allows students to prepare for official university exams through curated course catalogs and realistic, interactive test simulations.

### Entities

The application manages a hierarchical domain model structured around a **Primary Entity** and a **Secondary Entity**:

#### 1. Primary Entity: `Subject` (*Asignatura*)
The core entity represents an academic subject belonging to the Software Engineering degree curriculum. It serves as the primary container for study resources, course metadata, and related exam simulations.

* **Attributes:**
  * `name`: Official title / name of the subject (must be unique).
  * `description`: Comprehensive syllabus overview, competencies, and description.
  * `courseYear`: Academic year within the degree (`1st Year`, `2nd Year`, `3rd Year`, `4th Year`).
  * `semester`: Term / semester (`1st Semester`, `2nd Semester`).
  * `image`: Representative cover image / banner visual for the subject card and detail view.
* **Associated Images:** **Yes**. Each subject record is linked to a cover image that visually represents the discipline in the catalog grid and detail headers.

#### 2. Secondary Entity: `Test` (*Simulacro de Examen*)
The secondary entity represents an exam simulation or test evaluation associated with a specific subject. Each subject can hold multiple tests corresponding to different exam sessions, partial assessments, or practice modules. Observe that $1$ Subject contains $N$ tests.

* **Attributes:**
  * `id`: Unique identifier of the test.
  * `subjectId`: Foreign key / reference linking the test to its parent `Subject`.
  * `title`: Title or session name of the exam simulation (e.g., *"Midterm Exam - Units 1 to 4"*).
  * `description`: Overview, topics covered, instructions, and rules for the test.
  * `difficulty`: Difficulty level (`Easy`, `Medium`, `Hard`).
  * `duration`: Recommended time limit in minutes (e.g., `45`, `60`, `90`).
  * `image`: Optional badge, topic thumbnail, or exam icon.
* **Associated Images:** **Optional**. Tests may include an illustrative icon, diagram, or difficulty badge.


---

### Search and Categorization

* **Search Engine:**
  * Free-text search matching the **Subject** name or title (as well as keywords in its syllabus description). The search bar allows students to quickly locate any course in the curriculum.
* **Categorization and Filtering:**
  * **Academic Year:** Quick filters by degree progression (`1st Year`, `2nd Year`, `3rd Year`, `4th Year`).
  * **Semester / Term:** Filtering by study period (`1st Semester`, `2nd Semester`).
  * **Test Difficulty & Type (Detail Level):** Inside each subject view, simulations can be filtered by difficulty level and exam format.

---

## Design and Visual Identity

The web application adheres to the official **Universidad Rey Juan Carlos (URJC)** corporate visual identity:
* **Typography:** **Inter** (Google Fonts) as the primary digital typeface for legibility and modern hierarchy.
* **Color Palette:**
  * **URJC Red (Primary):** `#CB0017` (Pantone 485 C) — brand accents, call-to-action buttons, active navigation states.
  * **Dark Neutrals:** `#000000` / `#212529` — high-contrast typography, dark navigation headers, footers.
  * **Light Backgrounds:** `#FFFFFF` / `#F8F9FA` — clean card surfaces and readable content containers.
* **Layout:** Fully responsive multi-device design implemented with the **Bootstrap 5 (v5.2.3)** Grid System.

---

## Technical References

* **Base Template:** [Start Bootstrap - Shop Homepage](https://github.com/StartBootstrap/startbootstrap-shop-homepage) (customized and adapted for an academic course catalog and exam simulator).
* **UI Framework:** [Bootstrap 5.2.3](https://getbootstrap.com/) & [Bootstrap Icons](https://icons.getbootstrap.com/).
* **Data Sources:** Structured curriculum datasets located in `data/`.

---

## Practice 1: Web Page Layout with HTML and CSS

### Screenshots

#### 1. Main Page (Subject catalog grid) 
Responsive catalog displaying the subjects in a 1-column (mobile), 2-column (tablet) or 3-column (desktop) grid using Boostrap. Each card shows the basic information of the main entity (subject name, cover image, academic year, and semester) along with a button to access its detail page. It also features an action button on the top-right to add a new subject

![Main Page](public/assets/screenshots/main-page2.png)

#### 2. Detail Page (Subject view & simulation management) 
Detailed view of a selected subject, showing its full information (title, academic year, semester, cover image, description, and syllabus) along with action buttons ("Edit", "Delete", and "Back to Home"). It also lists all related secondary entities (simulations) with individual "Edit" and "Delete" buttons, followed by a form to create and add a new simulation to the subject.

![Detail Page](public/assets/screenshots/detail-page-complete2.png)

#### 3. New Subject Page (Primary entity creation form) 
Form page to create a new subject. It includes specific input fields for all its attributes (title, description, academic year, semester, and cover image upload), featuring action buttons to either save the new item or cancel and return to the main catalog.

![New Subject Page](public/assets/screenshots/new-subject2.png)


### Team Participation

#### Irene Ramos Martínez-Campos

**Tasks performed:**

* Design and complete implementation of the subject detail view across 5 subjects (`detalle-*.html`), including syllabus, primary entity action buttons, secondary entity list (exam simulations accordion with individual edit/delete actions), and the new simulation creation form.
* Initial HTML structural layout of the main landing page (`index.html`) using Bootstrap Grid.
* Adaptation of the catalog cards to domain entities with course, semester, difficulty, and duration metadata, connecting each card to its detail page.
* Custom CSS styling for card covers and header images (`object-fit: cover`) to ensure responsive design and prevent image deformation.

**Most significant commits:**

1. [73cfd01 - Update catalog cards to subjects with course, semester and links to detail pages](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/73cfd011a9d0bb17f3f85c52b5004c57e7b2e179): Refactored main catalog cards into primary entity subjects with course and semester badges, establishing direct navigation links to each subject detail view.
2. [d9feebc - Add subject detail pages with intro, syllabus, simulacros and new simulacro form](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/d9feebc829985909e622ae58e00fc0a645ff3292): Implemented five subject detail pages featuring all primary entity attributes, action buttons (Edit, Delete, Back), related secondary entities (practice exam accordion with actions), and the new simulation form.
3. [b2ec581 - Add cover image styles for cards and detail pages](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/b2ec5810be478e3260fa746c258d4f6c3604cfc2): Added responsive CSS styles in `custom.css` (`.card-img-top` and `.subject-cover`) ensuring consistent height and `object-fit: cover` to avoid image distortion across cards and detail headers.
4. [bdad554 - Add real example cards with subject, course, difficulty and duration](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/bdad5542b092ede6ed72142f8b0c6f130aa17b49): Adapted the base template catalog to the academic platform domain, replacing e-commerce items with exam simulations including course, semester, difficulty badges, and duration limits.
5. [c25e308 - Add cover images for the five subjects](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/c25e308141bfb5df13126a81299831c67e6a2778): Added cover images for the initial subjects to visually represent the academic catalog cards and detail page headers.

**Files with the most participation:**

1. [index.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/index.html): Built the initial HTML structural layout using the Bootstrap Grid System, adapted the academic course catalog cards with degree year, semester, difficulty badges and duration limits, and connected each card to its respective detail view.
2. [detalle-bases-datos.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-bases-datos.html): Designed and implemented the complete detail view for *Bases de Datos* (shared architectural base with `detalle-estadistica.html` and `detalle-logica.html`), structuring syllabus competencies, entity action buttons, exam simulations accordion with individual actions, and the new simulation creation form.
3. [detalle-estructuras-datos.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-estructuras-datos.html): Implemented the full subject detail page for *Estructuras de Datos*, including course overview, primary entity controls, related secondary entity practice exams list, and simulation creation inputs.
4. [detalle-fundamentos-web.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-fundamentos-web.html): Built the subject detail page for *Fundamentos de la Web*, defining course metadata, syllabus units, exam simulation accordion items, and the responsive simulation form.
5. [css/custom.css](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/css/custom.css): Added custom responsive CSS rules for catalog card covers (`.card-img-top`) and subject detail header banners (`.subject-cover`) utilizing `object-fit: cover` to prevent image distortion across different viewport sizes.

#### Antonio Manuel Machuca Hortelano

**Tasks performed:**

* Implementation and integration of the official Universidad Rey Juan Carlos (URJC) corporate visual identity in `css/custom.css`, including CSS root variables (`--urjc-red: #CB0017`, `--urjc-dark: #212529`), Google Fonts Inter typography, custom `.btn-urjc` buttons with interactive hover states, sticky navbar red accent border, and the `.course-anchor` scroll margin.
* Refactoring of the main subject catalog grid in `index.html` to support responsive 1-column (mobile), 2-column (tablet), and 3-column (desktop) views, eliminating inline styling and integrating the Bootstrap JS bundle.
* Integration of the global search bar form with search icon inside the navigation bar across the site.
* Implementation of the navbar dropdown menus for courses (1st, 2nd, 3rd year anchors) and subjects, synchronizing page titles and navigation links across all detail views.
* Creation of the "About Us" section (`#about`) contextualizing the platform's mission and the top call-to-action button redirecting to the subject creation form.

**Most significant commits:**

1. [db2c08e - Added search bar in nav](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/db2c08e60e0589acaf5bc81fa27f4cd0e563d500): Integration of the search form into the `<nav>` navigation bar, synchronized across all pages of the site.
2. [bea4fce - Add course dropdown to navigation and update course labels in detail pages](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/bea4fce27df36b1a84ed24c007f1165fdffd066a): Added the course category menu in the header with direct anchors and adapted the course labels.
3. [ffc516d - refactor(index): update 1-2-3 responsive grid, remove inline styles, and add bootstrap bundle](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/ffc516d19fec1f6a36266e93db7d8cc5b97be23e): Restructured the catalog grid to `row-cols-1 row-cols-md-2 row-cols-lg-3`, removed inline styles and added the Bootstrap JS bundle.
4. [689eb19 - feat(styles): integrate URJC visual identity with Inter font and brand variables](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/689eb19042c27019fcca4ff39862f92b73e634c8): Implemented the custom stylesheet `custom.css` with URJC CSS variables (#CB0017), Inter typography, normalized covers and hover effects.
5. [863b8d2 - feat(index): add create simulation button and about section](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/863b8d24ce47f5dbe773b203629ae30a37d80a18): Created the top action button that redirects to the new subject form and the "About us" section, adapting the template to the domain of the web.

**Files with the most participation:**

1. [index.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/index.html): Reorganized the catalog grid into 1-2-3 columns, added the search bar, the "About Us" section, and the "Crear nueva asignatura" button.
2. [css/custom.css](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/css/custom.css): Created the URJC custom styles (red theme colors, button styles, navbar border, and smooth anchor scrolling).
3. [detalle-sistemas-operativos.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-sistemas-operativos.html): Updated the navbar with the search bar, dropdowns, and corrected the course badges.
4. [detalle-estadistica.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-estadistica.html): Added the course anchors, updated labels, and added form placeholders.
5. [detalle-logica.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-logica.html): Synchronized the header, navigation links, and search bar.

#### David Sebastián Sticea Covaciu

**Tasks performed:**

* Complete design and implementation of the primary entity creation page (`nueva-asignatura.html`), building a clean form encapsulated in a Boostrap card with fields for title, description, academic year, semester and cover file upload, alongside Save and Cancel action buttons. 
* Implementation of additional subject detail pages (`detalle-algoritmos.html`, `detalle-daw.html`, `detalle-seguridad.html`, `detalle-sistemas-operativos.html`), including all their information and simulations list.
* Refined form layout and unified action button styles to match URJC corporate identity. 
  

**Most significant commits:**

1. [dd909b2 – Creado nuevo-simulacro.html. Añadido nav y footer](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/dd909b24d2e4cda46ef3eec86ec080f41b53cf8a): creation of the new subject page with the same footer and navigation as the rest of the pages.
2. [7f96ac2 – Added form fields](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/7f96ac2d987ce3fef36457d0376604ecced81932): added all the fields (title, description, degree year, semester and cover upload) to the new subject form alongside Save and Cancel buttons.
3. [78e82ed – Improved visuals of the form](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/78e82ed112835d1a235cf3e7d572ef7325672396): changed the new subject form to be inside of a card.
4. [66e579c - Fixed new subject form layout](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/66e579c50bd7bb6215973f02dce81c60e06c8833): changed the code of the form to use a row and then a column instead of just a column.
5. [7c53fe0 - Added detail page for the four remaining subjects](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/7c53fe0a2f24d1bc9aff5cee23a2e1f5333b8817): created `detalle-algoritmos.html`, `detalle-daw.html`, `detalle-seguridad.html`, `detalle-sistemas-operativos.html` and completed using the layout made by Irene. 

**Files with the most participation:**

1. [nueva-asignatura.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/nueva-asignatura.html): Created the entire page and form. 
2. [detalle-sistemas-operativos.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-sistemas-operativos.html): added all the subject information and its simulations. 
3. [detalle-daw.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-daw.html): added all the subject information and its simulations. 
4. [detalle-seguridad.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-seguridad.html): added all the subject information and its simulations. 
5. [detalle-algoritmos.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/detalle-algoritmos.html): added all the subject information and its simulations.

---

## Practice 2: Server-Side Web Application with Node.js

### Execution Instructions

#### Prerequisites

* **Node.js:** `v24.0.0` or higher (`"node": ">=24.0.0"` in `package.json`)
* **npm:** Included with Node.js
* **MongoDB:** Local MongoDB Community Server running on `mongodb://localhost:27017` (database name: `DBWebApp21`)

#### Steps to Run the Application

1. **Clone the repository:**
   ```bash
   git clone https://github.com/CodeURJC-FW-2026-27/webapp21.git
   cd webapp21
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start MongoDB:**
   Ensure the MongoDB service (`mongod`) is running on port `27017`.
   * On Windows (if installed as a service):
     ```powershell
     net start MongoDB
     ```
   * On macOS / Linux:
     ```bash
     sudo systemctl start mongod
     ```

4. **Start the server:**
   ```bash
   npm start
   ```
   *(For development with automatic reload on file changes, you can run `npm run watch`.)*

5. **Open in browser:**
   Navigate to [http://localhost:3000/](http://localhost:3000/). On first startup, if the database is empty, the server automatically loads the sample subjects, tests, and cover images into MongoDB and the `uploads/` folder.

---

### File Description

#### Backend (`src/`)

| File | Responsibility |
| :--- | :--- |
| `src/app.js` | Application entry point. Configures Express, static files (`public/` and `/uploads`), Mustache template engine, request body parsers, main router, 404 handler, Multer upload error handler, and global error middleware. Loads initial sample data on startup. |
| `src/database.js` | MongoDB connection and data access layer (`subjects` and `tests` collections). Implements pagination, search/course filtering (`escapeRegex`), safe `ObjectId` parsing (`parseObjectId`), and CRUD helpers for both entities. |
| `src/router.js` | Defines all HTTP routes for listing, searching, filtering, viewing details, creating, editing, and deleting subjects and tests, sharing unified create/edit flows (`saveSubject`, `saveTest`). |
| `src/validation.js` | Server-side form validation (`validateSubject` and `validateTest`) verifying required fields, lengths, numeric ranges, formats, uppercase subject start, and case-insensitive duplicate checks in MongoDB. |
| `src/imageStorage.js` | Multer configuration (`UPLOADS_FOLDER`), MIME type filtering (images only), 5 MB size limit, unique UUID filename generation, upload error middleware, and safe file deletion (`deleteImage`). |
| `src/load_data.js` | Startup seed loader (`loadSampleData`). Checks if MongoDB is empty and populates sample subjects, linked tests, and sample images from `data/` into `uploads/`. |
| `src/renderHelpers.js` | Shared view helper (`renderError`) used across routes and error handlers to render the unified error page `views/message.html`. |

#### Views & Templates (`views/`)

| File | Responsibility |
| :--- | :--- |
| `views/index.html` | Main catalog page displaying the paginated 1-2-3 responsive subject grid, course category filters, active filter badges, empty-state feedback, and pagination controls. |
| `views/detail.html` | Subject detail view displaying subject metadata, cover image, Edit/Delete actions, the list of linked tests in an accordion with individual Edit/Delete buttons, and the embedded form to create a new test. |
| `views/subject-form.html` | Shared Mustache form view for both creating a new subject and editing an existing one, including HTML5 validation attributes and current image preview on edit. |
| `views/test-form.html` | Edit page for an existing test, reusing the `test-fields` partial pre-filled with current values. |
| `views/message.html` | Unified confirmation and error feedback page used for all form submissions, deletions, 404 pages, and server errors. |
| `views/partials/head.html` | Shared `<head>` partial including metadata, favicon, Bootstrap CSS, Bootstrap Icons, and `custom.css`. |
| `views/partials/navbar.html` | Shared navigation bar partial with brand link, course filter dropdown, and search bar preserving active course filters. |
| `views/partials/footer.html` | Shared footer partial with team links and Bootstrap JS bundle. |
| `views/partials/test-fields.html` | Shared form fields partial for creating and editing tests (title, description, duration, difficulty). |

#### Data & Static Assets (`data/`, `public/`)

| File | Responsibility |
| :--- | :--- |
| `data/data.json` & `data/images/` | Initial seed dataset (9 subjects and 13 tests) and cover images copied to `uploads/` when the database starts empty. |
| `public/css/custom.css` | Custom URJC brand styling, responsive cover rules, pagination styling, and utility classes. |
| `package.json` | Project metadata, Node engine requirement, npm scripts (`start`, `watch`), and dependencies (`express`, `mongodb`, `mustache-express`, `multer`, `body-parser`). |

---

### Demo Video

* **YouTube Video:** *[Enlace al video](https://youtu.be/RT_YzREiqn4)*

---

### Team Participation

#### Irene Ramos Martínez-Campos

**Tasks performed:**

* Implemented the shared success and error feedback page and rendering helpers, including HTTP status handling for validation errors and missing resources.
* Implemented image uploads with Multer, including image type and size restrictions, generated filenames, and safe image deletion.
* Implemented subject creation, editing, and deletion with server-side validation, duplicate-name checks, image retention or replacement, and confirmation and error feedback.
* Improved the application with deterministic subject pagination, a maximum subject-name length, validation of the course filter, helper text for test fields, sticky footers, and fallback image backgrounds.
* Fixed the `renderError` import and moved `renderHelpers.js` to `src/`; fixed seed loading so orphaned tests are removed before sample data is reloaded.

**Most significant commits:**

1. [af4d849 - Implement shared confirmation and error view](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/af4d849f257335d4709c8e5107e0b34909a746ed): Added the reusable `message.html` feedback page and `renderSuccess` / `renderError` helpers.
2. [0b10aa0 - Implement image upload storage](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/0b10aa070f54ef876af967e5aa5dfa6036596487): Added Multer image uploads with type and size restrictions, unique filenames, error handling, and image deletion.
3. [3d677c0 - Implement subject creation with server-side validation](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/3d677c0e91e0d5d578ab4b1f9a3ca94626d8d4d9): Implemented subject creation with server-side validation, duplicate-name checks, image handling, and confirmation or error feedback.
4. [b9ef612 - Implement subject editing](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/b9ef612367244ecd5c32ccf788ffd27936f1810f): Added subject editing while retaining the current image when no replacement is uploaded.
5. [607e51e - Implement subject deletion](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/607e51e51cafc0dca2c5505882d7fb0c35a0edb4): Added subject deletion, including its image, with confirmation and not-found handling.

**Files with the most participation:**

1. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/router.js): Implemented and refined the subject creation, editing, and deletion routes and their response handling.
2. [src/imageStorage.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/imageStorage.js): Configured image uploads, upload error handling, and safe image deletion.
3. [src/validation.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/validation.js): Implemented server-side validation for subject creation and editing, including name uniqueness and field constraints.
4. [views/subject-form.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/subject-form.html): Built the shared subject form for creation and editing, with field constraints and current-image guidance.
5. [src/renderHelpers.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/renderHelpers.js): Added shared success and error rendering helpers and later moved them to the common `src/` directory.

#### Antonio Manuel Machuca Hortelano

**Tasks performed:**

* Prepared the Practice 2 application structure and configuration, including package dependencies, Node.js requirements, and the removal of obsolete Practice 1 files.
* Implemented the MongoDB connection and subject database operations, and added the startup loader for sample subjects, tests, and images.
* Created and integrated reusable Mustache navigation and footer partials, with catalog search and course-filter navigation.
* Implemented the MongoDB-backed subject catalog and pagination, and built the subject detail routes and view with image delivery and not-found handling.

**Most significant commits:**

1. [8b75ce7 - Implement MongoDB connection and subject CRUD operations](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/8b75ce72d60621fd2e0e9f93484a39e91795eee4): Connected the application to MongoDB and added database operations for subjects.
2. [a9d5c32 - Implement sample data loading](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/a9d5c32b366ccc33eae9a4413279119f1c43f0d9): Added startup loading for sample subjects, tests, and images when the database is empty.
3. [b7f2ae2 - Refactor views to use Mustache partials](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/b7f2ae2a02bb143cb66d0bfeb5f23a2bf07abd76): Replaced duplicated navigation and footer markup with reusable partials.
4. [e97ea2c - Implement catalog pagination](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/e97ea2cbec4791a66fbb4918f745235bef56b86f): Added MongoDB-backed pagination and pagination controls to the subject catalog.
5. [8a1861f - Update subject detail view and routing](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/8a1861f431b28b597cd55a6b257a0c65b5defef4): Connected the detail page to subject data and improved subject detail routes.

**Files with the most participation:**

1. [views/index.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/index.html): Built the MongoDB-backed catalog display, course filters, and pagination controls.
2. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/router.js): Implemented catalog, pagination, and subject detail routing and request handling.
3. [src/app.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/app.js): Configured application startup, database initialization, and global error handling.
4. [src/database.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/database.js): Added MongoDB connection and subject queries, including the operations used by the catalog.
5. [views/detail.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/detail.html): Created the subject detail layout and integrated its data and image display.

#### David Sebastián Sticea Covaciu

**Tasks performed:**

* Implemented full CRUD functionality for the secondary entity (`Test` / *Simulacros*) in [src/database.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/database.js) and [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/router.js), including listing tests on the subject detail page, creating new tests, editing existing ones with a shared `test-fields.html` partial and `test-form.html`, and deleting tests.
* Implemented server-side validation for tests (`validateTest`) and duplicate-prevention checks in MongoDB on both creation and editing, alongside shared `saveTest` logic.
* Implemented combined catalog search by subject name (with escaped regex) and course category filtering in MongoDB, preserving active filters and search terms across pagination links and navigation controls.
* Improved application robustness and error handling by adding `parseObjectId` validation across all routes, 404 and global error handlers, and fixing layout/styling details in `message.html` and `subject-form.html`.
* Consolidated test database operations into `src/database.js`, unified `UPLOADS_FOLDER` configuration, and refactored identifiers and comments to English.

**Most significant commits:**

1. [07e9fb8 - Implemented search and category filtering](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/07e9fb8c7addf4318fe8902fab51a21157321320): Implemented MongoDB regex search (with escaped special characters) and course category buttons (`Todos`, `1º`–`4º`), preserving filters across pagination.
2. [e1730a1 - Improved error control](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/e1730a1bb82f02da1fa1c503a0451deeff463251): Added `parseObjectId` route protection, 404 handler, and global error middleware using `message.html` so invalid IDs or URLs never crash the server.
3. [0c1c7d8 - Added test deletion](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/0c1c7d858845a57d83fb90de772f436f7a669645): Implemented test deletion route and database operation verifying parent subject ownership and showing feedback via `message.html`.
4. [eb240aa - Created test-form and test-fields partial view](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/eb240aaecd1dd9f3adc6e178a67cb2a35d074d88): Created the reusable `test-fields.html` partial and `test-form.html` view to share form fields between test creation and editing.
5. [99e06c7 - Added test creation](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/99e06c784311c8d46583149771aca13527a87890): Implemented test creation endpoint, server-side validation, and integration with the subject detail view.

**Files with the most participation:**

1. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/router.js): Implemented search/category filtering routes, test CRUD endpoints, `parseObjectId` guards, and shared save flows.
2. [src/database.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/database.js): Implemented test CRUD queries, `escapeRegex` and `parseObjectId` helpers, and MongoDB search/course filter queries.
3. [src/validation.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/validation.js): Implemented and refined server-side test validation (`validateTest`) including duplicate title checks during edits.
4. [views/index.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/index.html): Added category filter buttons, active filter badges, empty search state message, and pagination links preserving filters.
5. [views/detail.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/detail.html): Integrated the dynamic test accordion list, edit/delete actions, and the `test-fields` partial for creating tests.

---

## Practice 3: Improving User Experience with JavaScript

### Execution Instructions

#### Prerequisites

* **Node.js:** `v24.0.0` or higher (`"node": ">=24.0.0"` in `package.json`)
* **npm:** Included with Node.js
* **MongoDB:** Local MongoDB Community Server running on `mongodb://localhost:27017` (database name: `DBWebApp21`)

#### Steps to Run the Application

1. **Clone the repository:**
   ```bash
   git clone https://github.com/CodeURJC-FW-2026-27/webapp21.git
   cd webapp21
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start MongoDB:**
   Ensure the MongoDB service (`mongod`) is running on port `27017`.
   * On Windows (if installed as a service):
     ```powershell
     net start MongoDB
     ```
   * On macOS / Linux:
     ```bash
     sudo systemctl start mongod
     ```
   *(If upgrading from Practice 2 with the old 9-subject dataset, drop the `DBWebApp21` database once before starting the server so `load_data.js` automatically seeds all 20 sample subjects, 36 tests, and 20 cover images required to test infinite scroll across 4 pages.)*

4. **Start the server:**
   ```bash
   npm start
   ```
   *(For development with automatic reload on file changes, you can run `npm run watch`.)*

5. **Open in browser:**
   Navigate to [http://localhost:3000/](http://localhost:3000/). On first startup, if the database is empty, the server automatically loads the 20 sample subjects, 36 tests, and 20 cover images into MongoDB and the `uploads/` folder.

---

### File Description

#### Backend (`src/`)

| File | Responsibility |
| :--- | :--- |
| `src/app.js` | Application entry point. Configures Express, static files (`public/` and `/uploads`), Mustache template engine, `bodyParser.urlencoded`, main router, 404 handler, and global error middleware. Loads initial sample data on startup. |
| `src/database.js` | MongoDB connection and data access layer (`subjects` and `tests` collections). Implements `PAGE_SIZE = 6` pagination (`skip`/`limit`), search/course filtering (`escapeRegex`), safe `ObjectId` parsing (`parseObjectId`), case-insensitive duplicate lookups, and CRUD operations for both entities. |
| `src/router.js` | Defines SSR page routes and AJAX JSON endpoints: `GET /subjects/page` (paginated HTML fragment + `hasMore` for infinite scroll), `GET /subjects/available-name`, `GET /subjects/:id/tests/available-title`, JSON responses for creating/editing/deleting subjects and tests, server-side image removal on subject edit, and shared JSON error/middleware helpers (`requireSubjectJson`, `requireTestJson`, `renderViewHtml`). Removed the legacy `GET /subjects/:id/tests/:testId/edit` page route. |
| `src/validation.js` | Exports shared select constants (`COURSE_YEARS`, `SEMESTERS`, `DIFFICULTIES`) and server-side form validation (`validateSubject` and `validateTest`), kept active alongside client-side validation to guarantee data integrity and demonstrate server error modals. |
| `src/imageStorage.js` | Multer configuration (`UPLOADS_FOLDER`), MIME type filtering (JPEG, PNG, GIF, WEBP), 5 MB size limit, unique UUID filename generation, JSON upload error handling (`uploadSingleImage`), and safe file deletion (`deleteImage`). |
| `src/load_data.js` | Startup seed loader (`loadSampleData`). Checks if MongoDB is empty and populates the 20 sample subjects, 36 linked tests, and 20 cover images from `data/` into `uploads/`. |
| `src/renderHelpers.js` | View helper (`renderError`) used by 404 routes and non-AJAX server error handlers to render `views/message.html`. |

#### Client-Side JavaScript (`public/js/`)

| File | Responsibility |
| :--- | :--- |
| `public/js/ui.js` | Shared ES module with UI helpers used across all pages: `showErrorModal`, `confirmAction` (`Promise<boolean>`), `setLoading` (button spinner + disabled state), `sendForm` (`fetch` + JSON + network error handling), `setFieldError`, `clearFieldErrors`, and `debounce`. |
| `public/js/validation.js` | Shared ES module replicating all server-side subject, test, and image validation rules (`validateSubjectName`, `validateSubjectDescription`, `validateCourseYear`, `validateSemester`, `validateImageFile`, `validateTestTitle`, `validateTestDescription`, `validateTestDifficulty`, `validateTestDuration`). |
| `public/js/infinite-scroll.js` | Implements catalog infinite scroll on `index.html` using `IntersectionObserver` on `#scrollSentinel`, loading `/subjects/page` with active search/course filters, displaying `#scrollSpinner`, and inserting rendered subject cards dynamically. |
| `public/js/subject-form.js` | Unified client-side logic for creating and editing subjects: Bootstrap validation, debounced real-time name availability check via AJAX, `FormData` submission without page reload, button spinner, error modal handling, and integration with `image-picker.js`. |
| `public/js/image-picker.js` | Cover image selector component for `subject-form.html`: instant image preview (`URL.createObjectURL`), "Quitar imagen" button (clearing the input and flagging `removeImage=true` on edit), drag-and-drop via `DataTransfer`, and client-side MIME/size validation. |
| `public/js/detail-tests.js` | Client-side AJAX CRUD for practice exams (`tests`) on `detail.html` using event delegation: Bootstrap validation, live debounced duplicate-title check, URL-encoded form submission, form reset + dynamic insertion on create, inline edit form toggle and replacement, dynamic removal on delete, and empty-state toggling. |
| `public/js/detail-subject.js` | Client-side AJAX subject deletion on `detail.html`: intercepts delete submit, prompts with Bootstrap `#confirmModal` (`confirmAction`), shows button spinner (`setLoading`), calls `POST /subjects/:id/delete`, and redirects to `/` on success or opens `#errorModal` on error. |
| `public/js/bootstrap.bundle.min.js` | Bootstrap 5.2.3 JavaScript bundle (including Popper) powering modals, accordions, and dropdowns. |

#### Views & Templates (`views/`)

| File | Responsibility |
| :--- | :--- |
| `views/index.html` | Main catalog page using `{{> subject-card}}` inside `#subjectsGrid` with `data-*` pagination/filter attributes, `#scrollSpinner`, `#scrollSentinel`, and `infinite-scroll.js` (manual `.pagination` and inline `#about` section removed). |
| `views/detail.html` | Subject detail view with fallback cover placeholder when no image is set, AJAX subject delete form (`detail-subject.js`), test accordion (`{{> test-item}}`), and AJAX test creation form (`detail-tests.js`). |
| `views/subject-form.html` | Shared Mustache form for creating and editing subjects with Bootstrap validation (`novalidate`, `.needs-validation`, `.invalid-feedback`), drag-and-drop image zone, live preview, "Quitar imagen" button, and hidden `removeImage` input. |
| `views/subject-cards-fragment.html` | Wrapper view rendering `{{> subject-card}}` for `GET /subjects/page` AJAX responses without `mustache-express` partial cache collisions. |
| `views/test-item-fragment.html` | Wrapper view rendering `{{> test-item}}` for test creation/edit AJAX responses without `mustache-express` partial cache collisions. |
| `views/message.html` | Error page retained for non-AJAX 404 routes and unexpected page-level errors. |
| `views/partials/modals.html` | Shared Bootstrap `#errorModal`, `#confirmModal`, and `#aboutModal` ("Sobre nosotros") included on every page through `footer.html`. |
| `views/partials/subject-card.html` | Reusable subject card partial with fallback placeholder when a subject has no cover image, shared by `index.html` and `subject-cards-fragment.html`. |
| `views/partials/test-item.html` | Reusable test accordion item partial containing both the read-only view and the hidden inline edit form (replacing the removed `views/test-form.html` page). |
| `views/partials/test-fields.html` | Shared test form fields partial updated for Bootstrap validation (`.invalid-feedback`, no inline `oninvalid` handlers), reused by both create and inline-edit test forms. |
| `views/partials/head.html`, `navbar.html`, `footer.html` | Shared layout partials (`navbar.html` renders dynamic `courseLinks` and opens `#aboutModal`; `footer.html` includes `{{> modals}}` and `bootstrap.bundle.min.js`). |

#### Data & Static Assets (`data/`, `public/`)

| File | Responsibility |
| :--- | :--- |
| `data/data.json` & `data/images/` | Expanded seed dataset with **20 subjects** (covering 4 pages with `PAGE_SIZE = 6`, including 7 subjects in 2nd year to test filtered infinite scroll), **36 practice tests**, and **20 cover images**. |
| `public/css/custom.css` | Custom URJC brand styling, responsive cover rules, fallback image backgrounds, drag-and-drop zone styles (`.image-dropzone`, `.is-dragover`), and `.subject-image-preview` (obsolete `.pagination` rules removed). |
| `package.json` | Project metadata, Node engine requirement, npm scripts (`start`, `watch`), and dependencies. |

---

### Demo Video

* **YouTube Video:** [Practice 3 Demo Video](https://youtu.be/_XIgYWBhG2E)

---

### Team Participation

#### Irene Ramos Martínez-Campos

**Tasks performed:**

* Extracted reusable test partials (`views/partials/test-item.html` and `views/test-item-fragment.html`), updated `views/detail.html` to render `{{> test-item}}` with Bootstrap validation on `#createTestForm` and empty-state toggling (`#noTestsMessage`), cleaned inline validation attributes from `views/partials/test-fields.html` to adopt Bootstrap `.invalid-feedback`, and removed the legacy `views/test-form.html` page and its `GET` route.
* Implemented full client-side AJAX CRUD for practice exams (`tests`) on the subject detail page (`public/js/detail-tests.js`) using event delegation on `#testsAccordion`, including Bootstrap validation, debounced live duplicate-title checks (`GET /subjects/:id/tests/available-title`), URL-encoded form submission with button spinners, automatic form reset and dynamic DOM insertion on create, inline edit form transformation and replacement, and dynamic DOM removal with empty-state updates on delete.
* Converted test creation, editing, and deletion endpoints in `src/router.js` to standardized JSON responses (`{ html }` / `{ errors }`), added the live title availability route, and refactored shared JSON error and lookup middlewares (`requireSubjectJson`, `requireTestJson`, `renderViewHtml`, `sendJsonError`, `sendJsonServerError`, `sendSubjectNotFoundJson`, `sendTestNotFoundJson`) for reuse across all AJAX endpoints.
* Resolved a `mustache-express` partial cache collision by rendering AJAX HTML fragments through a dedicated wrapper view (`views/test-item-fragment.html`).

**Most significant commits:**

1. [452dd37 - Extract test-item partial and prepare Bootstrap validation in test-fields](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/452dd376e1b70172d0de44ce6d99c74726a82c0c): Extracted `views/partials/test-item.html`, updated `views/detail.html`, and migrated `views/partials/test-fields.html` to Bootstrap `.invalid-feedback` blocks without inline handlers.
2. [5d81508 - Add AJAX title availability check and JSON create endpoint](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/5d81508d95e71556176694196422c997b59d27a5): Added `GET /subjects/:id/tests/available-title`, converted test creation in `src/router.js` to return JSON (`{ html }` / `{ errors }`), and introduced shared JSON middleware and fragment rendering helpers.
3. [120bef4 - Implement AJAX test creation with Bootstrap and live title validation](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/120bef47f7a1deaf423a82fc499eaf567ceb3aa3): Implemented dynamic test creation in `public/js/detail-tests.js` without page reload, with Bootstrap validation, debounced live title uniqueness checks, spinner feedback, form reset, and DOM insertion.
4. [328d669 - Implement inline test editing with shared Bootstrap and AJAX validation](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/328d6695b66855ce871913a3877e3da22bb22352): Replaced the dedicated test edit page with inline edit forms inside `test-item.html`, sharing client-side and AJAX validation with creation and replacing the item dynamically on save.
5. [1d3d131 - Implement AJAX test deletion with dynamic DOM removal and empty state](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/1d3d1311583e9552441f8c86fe277dc4d0fd3897): Implemented AJAX test deletion with event delegation, button spinner, dynamic DOM removal, and empty-state toggling when the last test is deleted.

**Files with the most participation:**

1. [public/js/detail-tests.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/public/js/detail-tests.js): Implemented client-side AJAX creation, inline editing, deletion, live debounced title validation, and event delegation for practice exams.
2. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/router.js): Implemented JSON test CRUD endpoints, `GET /subjects/:id/tests/available-title`, removal of the legacy edit route, and shared JSON error/lookup middlewares.
3. [views/partials/test-item.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/partials/test-item.html): Built the reusable test accordion item partial containing both the read-only view and the inline edit form.
4. [views/partials/test-fields.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/partials/test-fields.html): Migrated shared test form inputs to Bootstrap validation feedback without inline JavaScript handlers for reuse across create and inline edit forms.
5. [views/detail.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/detail.html): Integrated `{{> test-item}}`, `#noTestsMessage` empty-state toggling, Bootstrap validation on `#createTestForm`, and the `detail-tests.js` module script.

#### Antonio Manuel Machuca Hortelano

**Tasks performed:**

* Designed and implemented the shared Practice 3 client infrastructure used by the whole team: Bootstrap modals (`views/partials/modals.html`), shared UI/AJAX helpers (`public/js/ui.js`), and shared client-side validation rules (`public/js/validation.js`).
* Implemented Bootstrap client-side validation and debounced real-time name availability checks (`GET /subjects/available-name`) for the shared subject creation and editing form (`views/subject-form.html`, `public/js/subject-form.js`).
* Implemented AJAX submission with `FormData`, button loading spinners, and Bootstrap error modal feedback for creating and editing subjects without losing form data, redirecting to the detail page on success.
* Updated `src/imageStorage.js` (`uploadSingleImage`) and `src/router.js` (`saveSubject`) so Multer upload errors and validation/server errors return standardized JSON responses (`{ errors }`) instead of full HTML error pages.

**Most significant commits:**

1. [90f6228 - Add shared Bootstrap modals for error handling and confirmation](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/90f6228057cb5e12d0d9ea2e37cae78c5e79f473): Added `#errorModal`, `#confirmModal`, and the shared `public/js/ui.js` helper module.
2. [5c90d9e - Add comprehensive client-side validation rules for subjects and tests](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/5c90d9ea2d231e083b09b0b05636cd901211bfb6): Implemented `public/js/validation.js` mirroring server-side rules for subjects, tests, and images.
3. [1bd8f0d - Implement client-side validation logic for subject form](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/1bd8f0d98d25adabab1df4ec5f3a4de92e16b26f): Added Bootstrap validation and per-field error feedback on `subject-form.js`.
4. [31b06c9 - Add asynchronous name availability check for subject form](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/31b06c9214bbcfaa99eca4c6f6d1b390dbf73818): Implemented debounced real-time subject name checks and `GET /subjects/available-name`.
5. [5d34b37 - Implement AJAX form submission with error handling and loading state](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/5d34b378aed0874e4dee79ba050bce7b36d0ba76): Completed AJAX `FormData` submission, loading spinner, server error modal, and redirect flow.

**Files with the most participation:**

1. [public/js/ui.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/public/js/ui.js): Built the shared client-side modal, spinner, `fetch`, validation feedback, and debounce helpers.
2. [public/js/validation.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/public/js/validation.js): Implemented reusable client-side validation functions for subjects, tests, and cover images.
3. [public/js/subject-form.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/public/js/subject-form.js): Implemented real-time name validation, full form validation, and AJAX submission for create/edit.
4. [views/partials/modals.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/partials/modals.html): Created the shared Bootstrap error and confirmation modals included on every page.
5. [src/imageStorage.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/src/imageStorage.js): Updated Multer upload error handling (`uploadSingleImage`) to return standardized JSON errors.

#### David Sebastián Sticea Covaciu

**Tasks performed:**

* Expanded the sample dataset in `data/data.json` from 9 to 20 real URJC Software Engineering subjects (with 36 practice tests and 20 cover images in `data/images/`), ensuring 4 full catalog pages (`PAGE_SIZE = 6`) and 7 subjects in 2nd year to demonstrate filtered infinite scroll.
* Implemented infinite scroll on the home page by extracting `views/partials/subject-card.html` and `views/subject-cards-fragment.html`, adding the MongoDB-backed `GET /subjects/page` JSON endpoint in `src/router.js`, removing manual `.pagination`, and implementing `public/js/infinite-scroll.js` with `IntersectionObserver`, active search/course filters, and a loading spinner.
* Built the cover image picker component (`public/js/image-picker.js`) and integrated it into `views/subject-form.html` and `public/js/subject-form.js` with instant image preview (`URL.createObjectURL`), a "Quitar imagen" button, drag-and-drop via `DataTransfer`, client-side MIME/size validation, server-side deletion of removed images from `uploads/` during edit (`src/router.js`), and safe fallback placeholders in `subject-card.html` and `detail.html` so no broken images ever appear.
* Converted subject deletion (`POST /subjects/:id/delete`) to JSON and implemented `public/js/detail-subject.js` using the Bootstrap confirmation modal (`confirmAction`), button spinner (`setLoading`), error modal handling, and redirection to `/` on success.

**Most significant commits:**

1. [860d54d - Added 11 subjects to data.json](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/860d54d50a57f7a459e63399647179131978e1e9): Expanded the seed catalog to 20 URJC Software Engineering subjects and 36 tests covering 4 catalog pages.
2. [3d6470c - Added GET /subjects/page](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/3d6470c2bdeee94040a841205d51c1cc63396e03): Added the paginated JSON endpoint returning Mustache-rendered subject card fragments and `hasMore`.
3. [a97b6b2 - Implemented infinite scroll](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/a97b6b28969902220091e277c42ff446fcc2b176): Implemented `public/js/infinite-scroll.js` with `IntersectionObserver`, spinner, active filters, and removal of manual pagination.
4. [399a116 - Implemented image-picker.js and updated subject-form](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/399a116fe3606633d39a7343224d233bfe43c8ba): Built the cover image picker with live preview, remove button, drag-and-drop, and JS file validation.
5. [ea4a3ed - Implemented AJAX subject deletion](https://github.com/CodeURJC-FW-2026-27/webapp21/commit/ea4a3eda74ce84193d76b47ddeef9e97a7b15d32): Implemented `public/js/detail-subject.js` with Bootstrap confirmation modal, spinner, AJAX deletion, and redirection to home.

**Files with the most participation:**

1. [public/js/infinite-scroll.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/public/js/infinite-scroll.js): Implemented `IntersectionObserver`-based infinite scroll with active search/course filters, spinner, and error modal handling.
2. [public/js/image-picker.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/public/js/image-picker.js): Implemented cover image preview, removal, drag-and-drop (`DataTransfer`), and client-side file type/size validation.
3. [public/js/detail-subject.js](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/public/js/detail-subject.js): Implemented AJAX subject deletion with Bootstrap confirmation modal, loading spinner, and redirection.
4. [views/partials/subject-card.html](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/views/partials/subject-card.html): Extracted the reusable subject card partial with fallback placeholder when a subject has no cover image.
5. [data/data.json](https://github.com/CodeURJC-FW-2026-27/webapp21/blob/main/data/data.json): Expanded the catalog dataset to 20 subjects and 36 practice tests alongside 11 new cover images in `data/images/`.

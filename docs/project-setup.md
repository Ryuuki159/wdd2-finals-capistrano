## Project Setup

Use this guide to setup speckit constitution.

### What to build

This project will be a web application for Game Retrospective App. This is similar to Metacritic site that review games, but this app will focused on the impact of games in the industry. The minimum age of game to qualify is 5 years and up. The application will have the following features:

- User authentication and authorization.
- Beautiful Landing page.
- User Profile management.
- Retrospective logic workflow
  - Create
  - Review
  - Published
- Unpublished workflow
- Panels will be:
  - Best Retrospective

### Tech Stack

| Domain   | Technology            | Reason                                                   |
| :------- | :-------------------- | :------------------------------------------------------- |
| Frontend | React + Vite          | For building modern user interface                       |
| Backend  | Express.js            | For server-side logic and API development                |
| Database | MongoDB               | For storing and managing user data. Use mongoose for ORM |
| Language | Javascript (ESModule) | For both frontend and backend                            |
| Testing  | Vitest                | For unit and integration test                            |

### Project Structure

- `frontend` and `backend` project are separate directories inside the `apps` folder.
- for shared types and interfaces, create a `shared` directory at the root level.
- This is a monorepo setup

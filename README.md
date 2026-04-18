# Profile Intelligence Service

A Node.js REST API that creates and manages enriched user profiles by aggregating demographic data from external APIs. Built with Express.js, MongoDB, and ESM modules.

## Features

- **Profile Creation**: Create user profiles enriched with demographic insights
- **External API Integration**: Aggregates data from:
  - [Genderize.io](https://genderize.io) - Gender prediction
  - [Agify.io](https://agify.io) - Age estimation
  - [Nationalize.io](https://nationalize.io) - Nationality prediction
- **Idempotent Operations**: Case-insensitive profile creation (no duplicates)
- **UUID v7 IDs**: Unique, sortable profile identifiers
- **Filtering**: Query profiles by gender, country, or age group
- **Full CRUD**: Create, read, retrieve filtered data, and delete profiles

## Tech Stack

- **Runtime**: Node.js (ESM modules)
- **Framework**: Express.js 5.2.1
- **Database**: MongoDB with Mongoose 9.4.1
- **UUID**: UUID v7 for unique identifiers
- **HTTP Client**: Axios
- **CORS**: Cross-Origin Resource Sharing enabled

## Prerequisites

- Node.js 18+ (ESM support)
- MongoDB instance running locally or remote
- npm or yarn

## Installation

1. Clone the repository:

```bash
git clone <repo-url>
cd hng_stage1
```

2. Install dependencies:

```bash
npm install
```

3. (Optional) Configure MongoDB URI in `config/db.js`:

```javascript
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/profile_intelligence";
```

## Running the Server

Start the development server with hot-reload:

```bash
npm start
```

The server will listen on **http://localhost:3000**

## API Endpoints

### POST /api/profiles

Create a new profile enriched with demographic data.

**Request:**

```json
{
  "name": "John Doe"
}
```

**Response (201):**

```json
{
  "status": "success",
  "data": {
    "id": "uuid-v7-string",
    "name": "John Doe",
    "gender": "male",
    "gender_probability": 0.95,
    "sample_size": 5000,
    "age": 32,
    "age_group": "adult",
    "country_id": "US",
    "country_probability": 0.75,
    "created_at": "2026-04-18T10:30:00.000Z"
  }
}
```

### GET /api/profiles

Retrieve all profiles with optional filtering.

**Query Parameters:**

- `gender` - Filter by gender (male/female)
- `country_id` - Filter by country code (e.g., US, GB)
- `age_group` - Filter by age group (child/teenager/adult/senior)

**Example:**

```
GET /api/profiles?gender=male&age_group=adult
```

**Response (200):**

```json
{
  "status": "success",
  "count": 2,
  "data": [
    {
      "id": "uuid-v7-string",
      "name": "John Doe",
      "gender": "male",
      "age": 32,
      "age_group": "adult",
      "country_id": "US"
    }
  ]
}
```

### GET /api/profiles/:id

Retrieve a specific profile by ID.

**Response (200):**

```json
{
  "status": "success",
  "data": {
    "id": "uuid-v7-string",
    "name": "John Doe",
    "gender": "male",
    "gender_probability": 0.95,
    "sample_size": 5000,
    "age": 32,
    "age_group": "adult",
    "country_id": "US",
    "country_probability": 0.75,
    "created_at": "2026-04-18T10:30:00.000Z"
  }
}
```

### DELETE /api/profiles/:id

Delete a profile by ID.

**Response (204):** No content

## Project Structure

```
hng_stage1/
├── index.js                    # Server entry point
├── package.json                # Dependencies & scripts
├── config/
│   └── db.js                   # MongoDB connection
├── controllers/
│   └── profileController.js    # Business logic & handlers
├── routes/
│   └── profileRoutes.js        # Route definitions
├── schema/
│   └── profileSchema.js        # MongoDB schema & model
└── README.md                   # This file
```

## Environment Variables

Create a `.env` file if you need to customize MongoDB URI:

```
MONGODB_URI=mongodb://localhost:27017/profile_intelligence
```

Default: `mongodb://localhost:27017/profile_intelligence`

## Error Handling

| Status | Description                             |
| ------ | --------------------------------------- |
| 400    | Missing or empty name                   |
| 404    | Profile not found                       |
| 422    | Invalid data type (name must be string) |
| 500    | Internal server error                   |
| 502    | External API request failed             |

## Dependencies

- `express` - Web framework
- `mongoose` - MongoDB ODM
- `axios` - HTTP client for external APIs
- `cors` - CORS middleware
- `uuidv7` - UUID v7 generation
- `nodemon` - Development hot-reload

## Development

- Nodemon watches for file changes and auto-restarts the server
- All imports use ESM syntax (`import`/`export`)
- MongoDB queries use case-insensitive regex for name lookups

## License

ISC

## Notes

- External API calls have a 5-second timeout
- Age groups are determined as:
  - **child**: age ≤ 12
  - **teenager**: age 13-19
  - **adult**: age 20-59
  - **senior**: age ≥ 60
- Profile names are trimmed and stored in their original case

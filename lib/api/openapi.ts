import "server-only";

const errorSchema = {
  type: "object",
  required: ["error", "message", "status"],
  properties: {
    error: { type: "string", example: "bad_request" },
    message: { type: "string" },
    status: { type: "integer" },
    details: {},
  },
};

const pageMeta = {
  type: "object",
  required: ["total", "limit", "offset", "count"],
  properties: {
    total: { type: "integer", example: 42 },
    limit: { type: "integer", example: 20 },
    offset: { type: "integer", example: 0 },
    count: { type: "integer", example: 20 },
  },
};

const team = {
  type: "object",
  required: ["id", "name", "players", "score", "createdAt", "updatedAt"],
  properties: {
    id: { type: "string", format: "uuid" },
    name: { type: "string" },
    players: { type: "array", items: { type: "string" } },
    score: { type: "integer" },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

const wordPack = {
  type: "object",
  required: [
    "id",
    "name",
    "difficulty",
    "words",
    "createdAt",
    "updatedAt",
  ],
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    difficulty: {
      type: "string",
      enum: ["easy", "medium", "hard", "expert"],
    },
    words: { type: "array", items: { type: "string" } },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

const paginationParams = [
  {
    name: "limit",
    in: "query",
    description: "Page size (1-100, default 20)",
    schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
  },
  {
    name: "offset",
    in: "query",
    description: "Number of rows to skip (default 0)",
    schema: { type: "integer", minimum: 0, default: 0 },
  },
];

const errorResponses = {
  "400": {
    description: "Bad request",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
  },
  "401": {
    description: "Missing or invalid token",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
  },
  "403": {
    description: "Token lacks required permissions",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
  },
  "404": {
    description: "Resource not found",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
  },
  "422": {
    description: "Validation failed",
    content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
  },
};

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Alias Game API",
    version: "1.0.0",
    description:
      "CRUD API for the Alias game (Lab 7). All resource endpoints require a Bearer JWT minted by /api/token.",
  },
  servers: [{ url: "/", description: "Same-origin" }],
  tags: [
    { name: "Auth", description: "JWT issuing" },
    { name: "Rooms", description: "Game rooms (lobby)" },
    { name: "Teams", description: "Team CRUD" },
    { name: "Word Packs", description: "Word pack CRUD" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Error: errorSchema,
      PageMeta: pageMeta,
      Team: team,
      TeamCreate: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
          players: { type: "array", items: { type: "string" } },
          score: { type: "integer", default: 0 },
        },
      },
      TeamUpdate: {
        type: "object",
        properties: {
          name: { type: "string" },
          players: { type: "array", items: { type: "string" } },
          score: { type: "integer" },
        },
      },
      TeamPage: {
        type: "object",
        required: ["data", "meta"],
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Team" } },
          meta: { $ref: "#/components/schemas/PageMeta" },
        },
      },
      WordPack: wordPack,
      WordPackCreate: {
        type: "object",
        required: ["name", "difficulty", "words"],
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          difficulty: {
            type: "string",
            enum: ["easy", "medium", "hard", "expert"],
          },
          words: { type: "array", items: { type: "string" }, minItems: 1 },
        },
      },
      WordPackUpdate: {
        type: "object",
        properties: {
          name: { type: "string" },
          difficulty: {
            type: "string",
            enum: ["easy", "medium", "hard", "expert"],
          },
          words: { type: "array", items: { type: "string" }, minItems: 1 },
        },
      },
      WordPackPage: {
        type: "object",
        required: ["data", "meta"],
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/WordPack" },
          },
          meta: { $ref: "#/components/schemas/PageMeta" },
        },
      },
      Room: {
        type: "object",
        required: ["id", "game", "name", "createdAt", "updatedAt"],
        properties: {
          id: { type: "string" },
          game: { type: "string", example: "alias" },
          name: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      RoomCreate: {
        type: "object",
        required: ["game"],
        properties: {
          id: { type: "string", description: "Optional room id; generated when omitted" },
          game: { type: "string" },
          name: { type: "string", nullable: true },
        },
      },
      RoomPage: {
        type: "object",
        required: ["data", "meta"],
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Room" } },
          meta: { $ref: "#/components/schemas/PageMeta" },
        },
      },
      TokenRequest: {
        type: "object",
        properties: {
          role: { type: "string", enum: ["ADMIN", "WRITER", "VISITOR"] },
          permissions: {
            type: "array",
            items: { type: "string", enum: ["READ", "WRITE", "DELETE"] },
          },
          subject: { type: "string" },
        },
      },
      TokenResponse: {
        type: "object",
        required: ["token", "tokenType", "expiresIn", "expiresAt"],
        properties: {
          token: { type: "string" },
          tokenType: { type: "string", example: "Bearer" },
          role: { type: "string" },
          permissions: { type: "array", items: { type: "string" } },
          expiresIn: { type: "integer", example: 60 },
          expiresAt: { type: "integer", description: "Unix epoch seconds" },
        },
      },
    },
  },
  paths: {
    "/api/token": {
      post: {
        tags: ["Auth"],
        summary: "Issue a JWT (60s TTL)",
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TokenRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Token issued",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TokenResponse" },
              },
            },
          },
          "400": errorResponses["400"],
        },
      },
      get: {
        tags: ["Auth"],
        summary: "Issue a JWT via query string (60s TTL)",
        parameters: [
          {
            name: "role",
            in: "query",
            schema: { type: "string", enum: ["ADMIN", "WRITER", "VISITOR"] },
          },
          {
            name: "permissions",
            in: "query",
            description: "Comma-separated permissions",
            schema: { type: "string", example: "READ,WRITE" },
          },
          { name: "subject", in: "query", schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Token issued",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TokenResponse" },
              },
            },
          },
          "400": errorResponses["400"],
        },
      },
    },
    "/api/rooms": {
      get: {
        tags: ["Rooms"],
        summary: "List rooms",
        security: [{ bearerAuth: [] }],
        parameters: [
          ...paginationParams,
          {
            name: "game",
            in: "query",
            schema: { type: "string" },
            description: "Filter by game key (e.g. alias, wormle)",
          },
        ],
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RoomPage" },
              },
            },
          },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
        },
      },
      post: {
        tags: ["Rooms"],
        summary: "Create or upsert a room",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RoomCreate" },
            },
          },
        },
        responses: {
          "200": {
            description: "Created or upserted",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Room" },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "422": errorResponses["422"],
        },
      },
    },
    "/api/rooms/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      get: {
        tags: ["Rooms"],
        summary: "Get a room",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Room" },
              },
            },
          },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
        },
      },
      delete: {
        tags: ["Rooms"],
        summary: "Delete a room",
        security: [{ bearerAuth: [] }],
        responses: {
          "204": { description: "Deleted" },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
        },
      },
    },
    "/api/teams": {
      get: {
        tags: ["Teams"],
        summary: "List teams",
        security: [{ bearerAuth: [] }],
        parameters: paginationParams,
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TeamPage" },
              },
            },
          },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
        },
      },
      post: {
        tags: ["Teams"],
        summary: "Create a team",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TeamCreate" },
            },
          },
        },
        responses: {
          "201": {
            description: "Created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Team" },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "422": errorResponses["422"],
        },
      },
    },
    "/api/teams/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      get: {
        tags: ["Teams"],
        summary: "Get a team",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Team" },
              },
            },
          },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
        },
      },
      put: {
        tags: ["Teams"],
        summary: "Update a team",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TeamUpdate" },
            },
          },
        },
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Team" },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
          "422": errorResponses["422"],
        },
      },
      patch: {
        tags: ["Teams"],
        summary: "Partially update a team",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TeamUpdate" },
            },
          },
        },
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Team" },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
          "422": errorResponses["422"],
        },
      },
      delete: {
        tags: ["Teams"],
        summary: "Delete a team",
        security: [{ bearerAuth: [] }],
        responses: {
          "204": { description: "Deleted" },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
        },
      },
    },
    "/api/wordpacks": {
      get: {
        tags: ["Word Packs"],
        summary: "List word packs",
        security: [{ bearerAuth: [] }],
        parameters: [
          ...paginationParams,
          {
            name: "difficulty",
            in: "query",
            schema: {
              type: "string",
              enum: ["easy", "medium", "hard", "expert"],
            },
          },
        ],
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/WordPackPage" },
              },
            },
          },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
        },
      },
      post: {
        tags: ["Word Packs"],
        summary: "Create a word pack",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/WordPackCreate" },
            },
          },
        },
        responses: {
          "201": {
            description: "Created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/WordPack" },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "409": {
            description: "Word pack id already exists",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
          "422": errorResponses["422"],
        },
      },
    },
    "/api/wordpacks/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "string" },
        },
      ],
      get: {
        tags: ["Word Packs"],
        summary: "Get a word pack",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/WordPack" },
              },
            },
          },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
        },
      },
      put: {
        tags: ["Word Packs"],
        summary: "Update a word pack",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/WordPackUpdate" },
            },
          },
        },
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/WordPack" },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
          "422": errorResponses["422"],
        },
      },
      patch: {
        tags: ["Word Packs"],
        summary: "Partially update a word pack",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/WordPackUpdate" },
            },
          },
        },
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/WordPack" },
              },
            },
          },
          "400": errorResponses["400"],
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
          "422": errorResponses["422"],
        },
      },
      delete: {
        tags: ["Word Packs"],
        summary: "Delete a word pack",
        security: [{ bearerAuth: [] }],
        responses: {
          "204": { description: "Deleted" },
          "401": errorResponses["401"],
          "403": errorResponses["403"],
          "404": errorResponses["404"],
        },
      },
    },
  },
} as const;

/**
 * @jest-environment node
 */

import { NextRequest } from "next/server";

jest.mock("../../../../../lib/database", () => ({ query: jest.fn() }));

import { query } from "../../../../../lib/database";
import { POST } from "../route";

const mockQuery = query as jest.MockedFunction<typeof query>;

const notification = JSON.stringify({
  Type: "Notification",
  Message: JSON.stringify({ eventType: "delivery", mail: { messageId: "ses-1" } }),
});

function post(path: string) {
  return POST(new NextRequest(`http://localhost${path}`, { method: "POST", body: notification }));
}

describe("POST /api/webhooks/ses", () => {
  const savedToken = process.env.SES_WEBHOOK_TOKEN;

  beforeEach(() => {
    mockQuery.mockReset();
    mockQuery.mockResolvedValue({ rows: [] } as never);
    process.env.SES_WEBHOOK_TOKEN = "hook-token";
  });

  afterAll(() => {
    process.env.SES_WEBHOOK_TOKEN = savedToken;
  });

  it.each([
    ["no token", "/api/webhooks/ses"],
    ["a wrong token", "/api/webhooks/ses?token=other"],
  ])("refuses a post with %s and reads nothing", async (_, path) => {
    const res = await post(path);

    expect(res.status).toBe(401);
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it("refuses every post while no token is set", async () => {
    delete process.env.SES_WEBHOOK_TOKEN;

    const res = await post("/api/webhooks/ses?token=");

    expect(res.status).toBe(401);
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it("handles a post that carries the token", async () => {
    const res = await post("/api/webhooks/ses?token=hook-token");

    expect(res.status).toBe(200);
    expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining("ses_message_id"), ["ses-1"]);
  });
});

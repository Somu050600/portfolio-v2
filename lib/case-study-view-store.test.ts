import { expect, test } from "bun:test";
import type { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { incrementCaseStudyViewWithClient } from "./case-study-view-store";

test("increments a case-study counter atomically and returns the updated value", async () => {
  let commandInput: Record<string, unknown> | undefined;
  const client = {
    send: async (command: { input: Record<string, unknown> }) => {
      commandInput = command.input;
      return { Attributes: { views: { N: "990" } } };
    },
  } as unknown as DynamoDBClient;

  const views = await incrementCaseStudyViewWithClient(
    client,
    "portfolio-case-study-views",
    "compliance-reporting",
  );

  expect(views).toBe(990);
  expect(commandInput).toEqual({
    TableName: "portfolio-case-study-views",
    Key: { slug: { S: "compliance-reporting" } },
    UpdateExpression: "ADD #views :increment SET #updatedAt = :updatedAt",
    ExpressionAttributeNames: {
      "#views": "views",
      "#updatedAt": "updatedAt",
    },
    ExpressionAttributeValues: {
      ":increment": { N: "1" },
      ":updatedAt": { S: expect.any(String) },
    },
    ReturnValues: "UPDATED_NEW",
  });
});

test("rejects a DynamoDB response without an updated numeric counter", async () => {
  const client = {
    send: async () => ({ Attributes: {} }),
  } as unknown as DynamoDBClient;

  expect(
    incrementCaseStudyViewWithClient(client, "views", "design-system"),
  ).rejects.toThrow("DynamoDB did not return an updated view count");
});

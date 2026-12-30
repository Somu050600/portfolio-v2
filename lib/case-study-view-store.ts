import {
  DynamoDBClient,
  UpdateItemCommand,
} from "@aws-sdk/client-dynamodb";
import { awsCredentialsProvider } from "@vercel/oidc-aws-credentials-provider";

let dynamoClient: DynamoDBClient | undefined;

function requireEnvironment(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function getDynamoClient(): DynamoDBClient {
  if (dynamoClient) return dynamoClient;

  const region = requireEnvironment("AWS_REGION");
  const roleArn = requireEnvironment("AWS_ROLE_ARN");
  dynamoClient = new DynamoDBClient({
    region,
    credentials: awsCredentialsProvider({
      roleArn,
      clientConfig: { region },
    }),
  });

  return dynamoClient;
}

export async function incrementCaseStudyViewWithClient(
  client: DynamoDBClient,
  tableName: string,
  slug: string,
): Promise<number> {
  const response = await client.send(
    new UpdateItemCommand({
      TableName: tableName,
      Key: { slug: { S: slug } },
      UpdateExpression: "ADD #views :increment SET #updatedAt = :updatedAt",
      ExpressionAttributeNames: {
        "#views": "views",
        "#updatedAt": "updatedAt",
      },
      ExpressionAttributeValues: {
        ":increment": { N: "1" },
        ":updatedAt": { S: new Date().toISOString() },
      },
      ReturnValues: "UPDATED_NEW",
    }),
  );
  const views = Number(response.Attributes?.views?.N);

  if (!Number.isSafeInteger(views) || views < 0) {
    throw new Error("DynamoDB did not return an updated view count");
  }

  return views;
}

export function incrementCaseStudyView(slug: string): Promise<number> {
  return incrementCaseStudyViewWithClient(
    getDynamoClient(),
    requireEnvironment("DYNAMODB_CASE_STUDY_VIEWS_TABLE"),
    slug,
  );
}

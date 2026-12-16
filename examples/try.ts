import { z } from "zod";
import { contract } from "../src";

const getUser = contract({
  method: "GET",
  path: "/users/1",
  responses: {
    200: z.object({ id: z.number(), email: z.email() }),
  },
});

async function main() {
  const res = await fetch("https://jsonplaceholder.typicode.com/users/9999");
  const result = await getUser.validate(res);
  console.log(result);
}

main();
//src/app/api/categories/options/route.js

import { withDatabase } from "@/lib/withDatabase";

import { getCategoryOptions } from "@/services/category.service";

import { success } from "@/utils/apiResponse";

export const GET = withDatabase(async () => {
  const categories = await getCategoryOptions();

  return success(
    "Category options fetched successfully",
    categories
  );
});
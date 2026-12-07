-- Product & Category primary keys: INTEGER -> TEXT (new rows use Prisma @default(cuid())).
-- Existing numeric ids are cast to text (e.g. "1") so data is preserved.

-- Drop foreign keys referencing Product.id
ALTER TABLE "ProductDeliveryPincode" DROP CONSTRAINT IF EXISTS "ProductDeliveryPincode_productId_fkey";
ALTER TABLE "HomePagePromotion" DROP CONSTRAINT IF EXISTS "HomePagePromotion_productId_fkey";
ALTER TABLE "ProductVariant" DROP CONSTRAINT IF EXISTS "ProductVariant_productId_fkey";
ALTER TABLE "ProductImage" DROP CONSTRAINT IF EXISTS "ProductImage_productId_fkey";
ALTER TABLE "ProductAttribute" DROP CONSTRAINT IF EXISTS "ProductAttribute_productId_fkey";
ALTER TABLE "ProductReport" DROP CONSTRAINT IF EXISTS "ProductReport_productId_fkey";
ALTER TABLE "Review" DROP CONSTRAINT IF EXISTS "Review_productId_fkey";
ALTER TABLE "WishlistItem" DROP CONSTRAINT IF EXISTS "WishlistItem_productId_fkey";
ALTER TABLE "Discount" DROP CONSTRAINT IF EXISTS "Discount_productId_fkey";
ALTER TABLE "Product" DROP CONSTRAINT IF EXISTS "Product_categoryId_fkey";

-- Drop foreign keys referencing Category.id
ALTER TABLE "Category" DROP CONSTRAINT IF EXISTS "Category_parentId_fkey";

-- Alter Product
ALTER TABLE "Product" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "Product" ALTER COLUMN "id" SET DATA TYPE TEXT USING ("id"::text);
ALTER TABLE "Product" ALTER COLUMN "categoryId" SET DATA TYPE TEXT USING (CASE WHEN "categoryId" IS NULL THEN NULL ELSE "categoryId"::text END);

-- Alter Category
ALTER TABLE "Category" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "Category" ALTER COLUMN "id" SET DATA TYPE TEXT USING ("id"::text);
ALTER TABLE "Category" ALTER COLUMN "parentId" SET DATA TYPE TEXT USING (CASE WHEN "parentId" IS NULL THEN NULL ELSE "parentId"::text END);

-- Alter productId foreign key columns
ALTER TABLE "ProductDeliveryPincode" ALTER COLUMN "productId" SET DATA TYPE TEXT USING ("productId"::text);
ALTER TABLE "HomePagePromotion" ALTER COLUMN "productId" SET DATA TYPE TEXT USING (CASE WHEN "productId" IS NULL THEN NULL ELSE "productId"::text END);
ALTER TABLE "ProductVariant" ALTER COLUMN "productId" SET DATA TYPE TEXT USING ("productId"::text);
ALTER TABLE "ProductImage" ALTER COLUMN "productId" SET DATA TYPE TEXT USING ("productId"::text);
ALTER TABLE "ProductAttribute" ALTER COLUMN "productId" SET DATA TYPE TEXT USING ("productId"::text);
ALTER TABLE "ProductReport" ALTER COLUMN "productId" SET DATA TYPE TEXT USING ("productId"::text);
ALTER TABLE "Review" ALTER COLUMN "productId" SET DATA TYPE TEXT USING ("productId"::text);
ALTER TABLE "WishlistItem" ALTER COLUMN "productId" SET DATA TYPE TEXT USING ("productId"::text);
ALTER TABLE "Discount" ALTER COLUMN "productId" SET DATA TYPE TEXT USING (CASE WHEN "productId" IS NULL THEN NULL ELSE "productId"::text END);

-- Cart.userId was INTEGER; align with User.id (TEXT)
ALTER TABLE "Cart" ALTER COLUMN "userId" SET DATA TYPE TEXT USING (CASE WHEN "userId" IS NULL THEN NULL ELSE "userId"::text END);

-- AdminSettings singleton id
ALTER TABLE "AdminSettings" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "AdminSettings" ALTER COLUMN "id" SET DATA TYPE TEXT USING ("id"::text);

-- Recreate foreign keys
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ProductDeliveryPincode" ADD CONSTRAINT "ProductDeliveryPincode_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "HomePagePromotion" ADD CONSTRAINT "HomePagePromotion_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductAttribute" ADD CONSTRAINT "ProductAttribute_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductReport" ADD CONSTRAINT "ProductReport_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Review" ADD CONSTRAINT "Review_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Discount" ADD CONSTRAINT "Discount_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
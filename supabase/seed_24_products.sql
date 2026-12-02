-- ============================================================================
-- Droppz Store - 24 Additional Clothing Products
-- Run this ONCE in Supabase SQL Editor
-- ============================================================================

do $$
declare
  v_cat_men bigint;
  v_cat_tshirts bigint;
  v_cat_hoodies bigint;
  v_cat_jackets bigint;
  v_cat_pants bigint;
  v_cat_target bigint;

  v_p bigint;
  v_var bigint;
  rec record;
begin
  -- Ensure all 5 categories exist
  insert into public.categories (name_en, name_ar, is_active)
  select v.name_en, v.name_ar, true
  from (values
    ('Men', 'رجالي'),
    ('T-Shirts', 'تيشيرتات'),
    ('Hoodies', 'هوديز'),
    ('Jackets', 'جاكيتات'),
    ('Pants', 'بناطيل')
  ) as v(name_en, name_ar)
  where not exists (
    select 1 from public.categories c where lower(c.name_en) = lower(v.name_en)
  );

  select id into v_cat_men from public.categories where lower(name_en) = 'men' limit 1;
  select id into v_cat_tshirts from public.categories where lower(name_en) = 't-shirts' limit 1;
  select id into v_cat_hoodies from public.categories where lower(name_en) = 'hoodies' limit 1;
  select id into v_cat_jackets from public.categories where lower(name_en) = 'jackets' limit 1;
  select id into v_cat_pants from public.categories where lower(name_en) = 'pants' limit 1;

  for rec in
    select * from (values
      -- 6 T-Shirts
      ('T-Shirts', 'Vintage Washed Crew Tee', 'تيشيرت كرو مغسول فينتاج', 'Soft enzyme-washed cotton tee with relaxed fit.', 'تيشيرت قطن ناعم بغسلة إنزيم وقصة مريحة.', '100% Cotton', 'قطن 100%', true, 'M', 'L', 'Charcoal', 'Black', 490, 620, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'),
      ('T-Shirts', 'Minimalist Pocket Tee', 'تيشيرت بجيب أمامي سادة', 'Clean everyday crewneck with chest utility pocket.', 'تيشيرت عملي يومي بجيب أمامي أنيق.', '100% Cotton', 'قطن 100%', false, 'M', 'XL', 'Olive', 'Sand', 460, 0, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80'),
      ('T-Shirts', 'Street Logo Oversized Tee', 'تيشيرت أوفر سايز بطباعة ستريت', 'Bold back-print graphic tee on 260 GSM cotton.', 'تيشيرت أوفر سايز بطباعة خلفية عصرية وقطن 260 جرام.', '100% Combed Cotton', 'قطن ممشط 100%', true, 'L', 'XL', 'Black', 'White', 550, 690, 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80'),
      ('T-Shirts', 'Ribbed Henley T-Shirt', 'تيشيرت هينلي بأزرار', 'Three-button henley neckline in breathable cotton.', 'تيشيرت بفتحة أزرار كلاسيك وخامة قطن مسامية.', '100% Cotton', 'قطن 100%', false, 'M', 'L', 'Navy', 'Grey', 510, 0, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80'),
      ('T-Shirts', 'Drop-Shoulder Waffle Tee', 'تيشيرت وافل أوفر سايز', 'Textured waffle-knit tee for effortless layering.', 'تيشيرت بخامة وافل مميزة مناسب للبس اليومي.', 'Cotton Waffle Knit', 'قطن وافل', false, 'M', 'L', 'Cream', 'Brown', 570, 700, 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80'),
      ('T-Shirts', 'Classic V-Neck Essential Tee', 'تيشيرت برقبة V كلاسيك', 'Lightweight fitted cotton tee for warm days.', 'تيشيرت خفيف بقصة متناسقة للأيام الدافئة.', '100% Egyptian Cotton', 'قطن مصري 100%', false, 'S', 'M', 'White', 'Black', 420, 0, 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80'),

      -- 6 Hoodies
      ('Hoodies', 'Heavyweight Boxy Hoodie', 'هودي بوكسي ثقيل 420 جرام', 'Ultra-thick 420 GSM cotton fleece with drop shoulders.', 'هودي ميلتون ثقيل جداً 420 جرام بأكتاف ساقطة.', '100% Cotton Fleece', 'قطن ميلتون 100%', true, 'M', 'L', 'Black', 'Heather Grey', 980, 1200, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80'),
      ('Hoodies', 'Acid-Wash Pullover Hoodie', 'هودي ووشد أسيد فينتاج', 'Distressed acid-wash hoodie with raw hem detail.', 'هودي بغسلة أسيد عصرية وتفاصيل ستريت وير.', '80% Cotton / 20% Polyester', '80% قطن / 20% بوليستر', false, 'L', 'XL', 'Washed Black', 'Slate', 940, 1150, 'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=800&q=80'),
      ('Hoodies', 'Half-Zip Mock Neck Hoodie', 'هودي نصف سوستة رقبة عالية', 'Modern half-zip sweatshirt with stand collar and pocket.', 'سويت شيرت بنصف سوستة ورقبة عالية وجيب أمامي.', 'French Terry', 'فرينش تيري', false, 'M', 'L', 'Olive', 'Black', 910, 0, 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80'),
      ('Hoodies', 'Embroidered Crest Hoodie', 'هودي مطرز شعار دروبز', 'Clean tonal embroidery on brushed fleece interior.', 'تطريز أنيق بنفس اللون على خامة ميلتون ناعمة.', '85% Cotton / 15% Polyester', '85% قطن / 15% بوليستر', true, 'M', 'XL', 'Sand', 'Navy', 890, 1050, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80'),
      ('Hoodies', 'Cropped Street Zip Hoodie', 'هودي بسوستة قصة كروب', 'Relaxed cropped zip-up hoodie with heavy metal zipper.', 'هودي بسوستة معدنية ثقيلة وقصة عصرية قصيرة.', 'Cotton Fleece', 'قطن ميلتون', false, 'M', 'L', 'Charcoal', 'Ash', 950, 0, 'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=800&q=80'),
      ('Hoodies', 'Thermal Lined Winter Hoodie', 'هودي مبطن فرو حراري', 'Extra-warm sherpa-lined hoodie built for cold nights.', 'هودي شتوي مبطن بالكامل للدفء في الليالي الباردة.', 'Sherpa Cotton Blend', 'قطن مبطن شيربا', false, 'L', 'XL', 'Dark Brown', 'Black', 1120, 1350, 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80'),

      -- 6 Jackets
      ('Jackets', 'Corduroy Sherpa Jacket', 'جاكيت كوردروي مبطن فرو', 'Vintage corduroy trucker jacket with warm sherpa collar.', 'جاكيت كوردروي كلاسيك بياقة فرو دافئة.', 'Cotton Corduroy', 'قطن كوردروي', true, 'M', 'L', 'Camel', 'Dark Brown', 1580, 1850, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80'),
      ('Jackets', 'Urban Windbreaker Jacket', 'جاكيت ويند بريكر مقاوم للرياح', 'Lightweight water-repellent windbreaker with packable hood.', 'جاكيت خفيف مقاوم للرياح والمطر بكابيشو.', 'Ripstop Nylon', 'نايلون ريبستوب', false, 'M', 'XL', 'Black', 'Olive', 1190, 0, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
      ('Jackets', 'Varsity College Jacket', 'جاكيت فارسيتي كوليدج', 'Classic varsity jacket with contrast sleeves and snap buttons.', 'جاكيت فارسيتي كلاسيك بأكمام متباينة وأزرار كبس.', 'Wool & Faux Leather', 'صوف وجلد صناعي', true, 'L', 'XL', 'Black/Cream', 'Navy/Grey', 1750, 2100, 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=800&q=80'),
      ('Jackets', 'Quilted Overshirt Shacket', 'شاكيت مبطن مربعات', 'Midweight quilted overshirt for effortless autumn layering.', 'شاكيت عملي مبطن مثالي للخريف والشتاء الخفيف.', 'Cotton Twill', 'قطن تويل', false, 'M', 'L', 'Olive', 'Charcoal', 1240, 0, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
      ('Jackets', 'Faux Leather Biker Jacket', 'جاكيت جلد بايكر أسود', 'Sleek biker jacket with asymmetric zip and silver hardware.', 'جاكيت جلد أنيق بسوستة جانبية وتفاصيل معدنية.', 'Premium Faux Leather', 'جلد صناعي فاخر', false, 'M', 'L', 'Black', 'Espresso', 1890, 2250, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80'),
      ('Jackets', 'Hooded Parka Winter Coat', 'باركا شتوي ثقيل بكابيشو', 'Longline insulated parka built for heavy winter weather.', 'جاكيت باركا طويل معزول حرارياً لأقسى برودة.', 'Waterproof Polyester', 'بوليستر ضد الماء', false, 'L', 'XL', 'Khaki', 'Black', 1950, 0, 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=800&q=80'),

      -- 6 Pants
      ('Pants', 'Slim Tapered Chino Pants', 'بنطلون تشينو سليم فيت', 'Stretch cotton chinos suitable for both office and casual.', 'بنطلون تشينو قطن مرن يناسب العمل والخروجات.', '98% Cotton / 2% Elastane', '98% قطن / 2% إيلاستان', false, '30', '32', 'Beige', 'Navy', 740, 890, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'),
      ('Pants', 'Parachute Wide Track Pants', 'بنطلون باراشوت واسع', 'Lightweight nylon parachute pants with bungee cord hem.', 'بنطلون باراشوت نايلون خفيف بأربطة سفلية قابلة للتعديل.', 'Crinkle Nylon', 'نايلون كرينكل', true, 'M', 'L', 'Black', 'Grey', 820, 980, 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=800&q=80'),
      ('Pants', 'Distressed Straight Jeans', 'بنطلون جينز ستريت مقطع', 'Straight-leg denim with subtle knee distressing.', 'بنطلون جينز قصة مستقيمة بتفاصيل عصرية خفيفة.', '100% Denim Cotton', 'قطن جينز 100%', false, '32', '34', 'Washed Blue', 'Black', 920, 0, 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80'),
      ('Pants', 'Pleated Wide Trousers', 'بنطلون قماش واسع بكسرات', 'Tailored wide-leg pleated trousers with crisp drape.', 'بنطلون قماش أنيق بكسرات أمامية وقصة واسعة مريحة.', 'Poly-Viscose Blend', 'بولي فيسكوز', false, '30', '32', 'Charcoal', 'Taupe', 860, 1020, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'),
      ('Pants', 'Heavy Fleece Open-Hem Pants', 'سويت بانتس واسع رجل مفتوحة', 'Relaxed wide-leg fleece sweatpants with open cuffs.', 'سويت بانتس ميلتون ثقيل بقصة واسعة ورجل مفتوحة.', '80% Cotton / 20% Polyester', '80% قطن / 20% بوليستر', true, 'M', 'L', 'Heather Grey', 'Black', 690, 820, 'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=800&q=80'),
      ('Pants', 'Carpenter Utility Jeans', 'بنطلون جينز كاربينتر بجيوب', 'Heavy duty carpenter denim with hammer loop and utility pocket.', 'بنطلون جينز كاربينتر متين بجيوب جانبية عملية.', '12oz Denim Cotton', 'دينم ثقيل 12 أونص', false, '32', '34', 'Indigo', 'Stone', 960, 0, 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80')
    ) as t(cat_name, name_en, name_ar, desc_en, desc_ar, fab_en, fab_ar, bestseller, sz1, sz2, col1, col2, price, compare_price, img_url)
  loop
    v_cat_target := case rec.cat_name
      when 'T-Shirts' then v_cat_tshirts
      when 'Hoodies' then v_cat_hoodies
      when 'Jackets' then v_cat_jackets
      else v_cat_pants
    end;

    insert into public.products (
      name_en, name_ar, description_en, description_ar,
      fragrance_family_en, fragrance_family_ar, is_active, is_bestseller
    ) values (
      rec.name_en, rec.name_ar, rec.desc_en, rec.desc_ar,
      rec.fab_en, rec.fab_ar, true, rec.bestseller
    ) returning id into v_p;

    insert into public.product_categories values (v_p, v_cat_target), (v_p, v_cat_men);

    -- Variant 1
    insert into public.product_variants (
      product_id, volume, color, price, compare_at_price, stock, is_active, is_on_sale
    ) values (
      v_p, rec.sz1, rec.col1, rec.price, rec.compare_price, 20, true, rec.compare_price > rec.price
    ) returning id into v_var;

    insert into public.variant_images (variant_id, url, is_thumbnail)
    values (v_var, rec.img_url, true);

    -- Variant 2
    insert into public.product_variants (
      product_id, volume, color, price, compare_at_price, stock, is_active, is_on_sale
    ) values (
      v_p, rec.sz2, rec.col2, rec.price, rec.compare_price, 15, true, rec.compare_price > rec.price
    ) returning id into v_var;

    insert into public.variant_images (variant_id, url, is_thumbnail)
    values (v_var, rec.img_url, true);
  end loop;
end $$;


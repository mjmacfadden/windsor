// The catalog of card designs. Ported from the `imagesData` array in the old scripts.js.
// Each design has, in public/img:
//   <file>.webp         the card as shown on screen (800 × 1120)
//   thumbs/<file>.webp  the grid thumbnail (320 × 448)
//   <file>.jpg          the same card as JPEG, only for link previews (some apps
//                       that show a picture for a pasted link don't read WebP)
// Print files (full size, for Printful) are kept apart, in public/img/print.
import { frontText } from "./front-text";

export type Design = {
  id: string;
  file: string;
  name: string;
  categories: string[];
  // Style tags for browsing: what the card looks like (see `styles`).
  tags: string[];
  // Who the card suits (see `recipients`). Empty means anyone.
  recipients: string[];
  printfulUrl: string;
};

export const PRINTFUL_HOME = "https://windsorgreetings.printful.me/";

// Shown on the front of the card before a design is picked.
export const PLACEHOLDER_IMAGE = "/img/choose_a_design.webp";

export const designs: Design[] = [
  { id: "1", file: "birthday_balloon_cake", name: "Birthday - Balloon Cake", categories: ["birthday","birthday_boy"], tags: ["cute"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-balloon-cake" },
  { id: "2", file: "birthday_cupcake_cart", name: "Birthday - Cupcake Cart", categories: ["birthday","birthday_boy"], tags: ["cute"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-cupcake-cart" },
  { id: "3", file: "birthday_cupcake_line_art", name: "Birthday - Cupcake Line Art", categories: ["birthday","birthday_girl"], tags: ["elegant","floral"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/greeting-card" },
  { id: "4", file: "birthday_gift_box", name: "Birthday - Gift Box", categories: ["birthday"], tags: ["cute"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-gift-box" },
  { id: "5", file: "birthday_happy_cake", name: "Birthday - Happy Cake", categories: ["birthday"], tags: ["cute"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-happy-cake" },
  { id: "6", file: "birthday_owl", name: "Birthday - Owl", categories: ["birthday"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-owl" },
  { id: "7", file: "birthday_unicorn", name: "Birthday - Unicorn", categories: ["birthday"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-unicorn" },
  { id: "8", file: "birthday_wreath", name: "Birthday - Wreath", categories: ["birthday"], tags: ["floral"], recipients: ["mom"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-wreath" },
  { id: "9", file: "halloween_jackolanterns", name: "Halloween - Jackolanterns", categories: ["halloween"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/greeting-card-67336ab02aa5c" },
  { id: "10", file: "halloween_haunted_hill", name: "Halloween - Haunted Hill", categories: ["halloween"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/halloween-haunted-hill" },
  { id: "11", file: "halloween_jackolantern_and_skull", name: "Halloween - Jackolantern and Skull", categories: ["halloween"], tags: ["vintage"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/halloween-jackolantern-and-skull" },
  { id: "12", file: "halloween_kitty", name: "Halloween - Kitty", categories: ["halloween"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/halloween-kitty" },
  { id: "13", file: "thank_you_bouquet", name: "Thank You - Bouquet", categories: ["thank_you"], tags: ["floral"], recipients: ["mom"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-bouquet" },
  { id: "14", file: "thank_you_hand_heart", name: "Thank You - Hand Heart", categories: ["thank_you"], tags: ["elegant"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-hand-and-heart" },
  { id: "15", file: "thank_you_heart_and_roses", name: "Thank You - Heart and Roses", categories: ["thank_you"], tags: ["floral"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-heart-and-roses" },
  { id: "16", file: "thank_you_watercolor_landscape", name: "Thank You - Watercolor Landscape", categories: ["thank_you"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-watercolor-landscape" },
  { id: "17", file: "thank_you_sun", name: "Thank You - Sun", categories: ["thank_you"], tags: ["cute"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-sun" },
  { id: "18", file: "thank_you_sunrise", name: "Thank You - Sunrise", categories: ["thank_you"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-sunrise" },
  { id: "19", file: "thank_you_unicorn", name: "Thank You - Unicorn", categories: ["thank_you"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-unicorn" },
  { id: "20", file: "thank_you_elephant", name: "Thank You - Elephant", categories: ["thank_you"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-elephant" },
  { id: "21", file: "hanukkah_clay", name: "Hanukkah - Clay", categories: ["hanukkah"], tags: ["cute"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/hanukkah-clay" },
  { id: "22", file: "hanukkah_snowy_menorah", name: "Hanukkah - Snowy Menorah", categories: ["hanukkah"], tags: ["elegant","scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/hanukkah-snowy-menorah" },
  { id: "23", file: "christmas_vintage_vector", name: "Christmas - Vintage Vector", categories: ["christmas"], tags: ["vintage","scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/christmas-vintage-vector" },
  { id: "24", file: "christmas_santa_cottage", name: "Christmas - Santa Cottage", categories: ["christmas"], tags: ["cute"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/christmas-santa-cottage" },
  { id: "25", file: "thanksgiving_turkey_barrel", name: "Thanksgiving - Turkey Barrel", categories: ["thanksgiving"], tags: ["animals"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-barrel" },
  { id: "26", file: "thanksgiving_turkey_on_pumpkin", name: "Thanksgiving - Turkey on Pumpkin", categories: ["thanksgiving"], tags: ["animals"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-on-pumpkin" },
  { id: "27", file: "christmas_sleigh_and_cottage", name: "Christmas - Sleigh and Cottage", categories: ["christmas"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/chrismtas-sleigh-and-cottage" },
  { id: "28", file: "christmas_home_and_tree", name: "Christmas - Home and Tree", categories: ["christmas"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/christmas-home-and-tree" },
  { id: "29", file: "congrautlations_hands_up", name: "Congratulations - Hands Up", categories: ["congratulations"], tags: ["floral"], recipients: ["coworker"], printfulUrl: "https://windsorgreetings.printful.me/product/congratulations-hands-up" },
  { id: "30", file: "congratulations_sip_sip_hooray", name: "Congratulations - Sip Sip, Hooray", categories: ["congratulations"], tags: ["funny"], recipients: ["friend"], printfulUrl: "https://windsorgreetings.printful.me/product/congratulations-sip-sip-hooray" },
  { id: "31", file: "graduation_congratulations_cap", name: "Graduation - Congratulations Cap", categories: ["graduation"], tags: ["cute"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/graduation-congratulations-cap" },
  { id: "32", file: "thanksgiving_stoic_turkey", name: "Thanksgiving - Stoic Turkey", categories: ["thanksgiving"], tags: ["funny","animals"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-stoic-turkey" },
  { id: "33", file: "thanksgiving_turkey_cornucopia", name: "Thanksgiving - Turkey Cornucopia", categories: ["thanksgiving"], tags: ["animals"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-cornucopia" },
  { id: "34", file: "congratulations_splat", name: "Congratulations - Splat", categories: ["congratulations"], tags: ["funny"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/congratulations-splat" },
  { id: "36", file: "just_because_mouse", name: "Just Because - Mouse", categories: ["just_because"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-mouse" },
  { id: "37", file: "just_because_thinking_of_you_bear", name: "Just Because - Thinking of You Bear", categories: ["just_because","get_well"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-bear" },
  { id: "38", file: "just_because_house_on_a_hill", name: "Just Because - House On A Hill", categories: ["just_because"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-house-on-a-hill" },
  { id: "39", file: "just_because_thinking_of_you_couple", name: "Just Because - Thinking of You Couple", categories: ["just_because","anniversary"], tags: ["elegant","scenic"], recipients: ["partner"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-thinking-of-you-couple" },
  { id: "40", file: "just_because_thinking_of_you_stars_and_sun", name: "Just Because - Thinking of You–– Stars and Sun", categories: ["just_because","get_well"], tags: ["cute"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-thinking-of-you-stars-and-sun" },
  { id: "41", file: "thank_you_fox", name: "Thank You - Fox", categories: ["thank_you"], tags: ["animals"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-fox" },
  { id: "42", file: "thank_you_cute_critters", name: "Thank You - Cute Critters", categories: ["thank_you"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-cute-critters" },
  { id: "43", file: "thank_you_critters", name: "Thank You - Critters", categories: ["thank_you"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-critters" },
  { id: "44", file: "thanksgiving_turkey_fence", name: "Thanksgiving - Turkey Fence", categories: ["thanksgiving"], tags: ["animals"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-fence" },
  { id: "45", file: "just_because_autumn_lake", name: "Just Because - Autumn Lake", categories: ["just_because"], tags: ["scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-autumn-lake" },
  { id: "46", file: "thank_you_bouquet_and_sun", name: "Thank You - Bouquet and Sun", categories: ["thank_you"], tags: ["floral"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-bouquet-and-sun" },
  { id: "47", file: "sympathy_cherry_blossom", name: "Sympathy - Cherry Blossom", categories: ["sympathy"], tags: ["elegant","floral","scenic"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/sympathy-cherry-blossom" },
  { id: "48", file: "birthday_party_sloth", name: "Birthday - Party Sloth", categories: ["birthday"], tags: ["funny","animals"], recipients: ["friend"], printfulUrl: "https://windsorgreetings.printful.me/product/party-like-a-sloth" },
  { id: "49", file: "birthday_dino_balloons", name: "Birthday - Dino Balloons", categories: ["birthday","birthday_boy"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-dino-balloons" },
  { id: "50", file: "birthday_baby_blue", name: "Birthday - Baby Blue", categories: ["birthday","birthday_boy"], tags: ["cute"], recipients: ["kids"], printfulUrl: "https://windsorgreetings.printful.me/product/baby-blue" },
  { id: "51", file: "birthday_pink_wreath", name: "Birthday - Pink Wreath", categories: ["birthday","birthday_girl"], tags: ["floral"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-pink-wreath" },
  { id: "52", file: "birthday_minimal_flowers", name: "Birthday - Minimal Flowers", categories: ["birthday","birthday_girl"], tags: ["elegant","floral"], recipients: [], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-minimal-flowers" },
  { id: "53", file: "just_because_hang_in_there", name: "Hang In There", categories: ["just_because","get_well"], tags: ["funny","animals"], recipients: ["friend"], printfulUrl: "https://windsorgreetings.printful.me/" },
  { id: "54", file: "sympathy_gentle_wildflowers", name: "Sympathy - Gentle Wildflowers", categories: ["sympathy"], tags: ["elegant","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "55", file: "graduation_soaring_stars", name: "Graduation - Soaring Stars", categories: ["graduation"], tags: ["elegant"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "56", file: "congratulations_champagne_toast", name: "Congratulations - Champagne Toast", categories: ["congratulations"], tags: ["elegant"], recipients: ["friend","coworker"], printfulUrl: PRINTFUL_HOME },
  { id: "57", file: "birthday_confetti_corgi", name: "Birthday - Confetti Corgi", categories: ["birthday"], tags: ["animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "58", file: "birthday_space_rocket", name: "Birthday - Space Rocket", categories: ["birthday","birthday_boy"], tags: ["cute"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "59", file: "birthday_wildflower_cake", name: "Birthday - Wildflower Cake", categories: ["birthday","birthday_girl"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "60", file: "birthday_disco_ball", name: "Birthday - Disco Ball", categories: ["birthday"], tags: ["retro"], recipients: ["friend"], printfulUrl: PRINTFUL_HOME },
  { id: "61", file: "birthday_skateboard_pup", name: "Birthday - Skateboard Pup", categories: ["birthday","birthday_boy"], tags: ["funny","cute","animals"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "62", file: "birthday_botanical_butterfly", name: "Birthday - Botanical Butterfly", categories: ["birthday","birthday_girl"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "63", file: "birthday_matcha_treat", name: "Birthday - Matcha & Cake", categories: ["birthday"], tags: ["cute"], recipients: ["mom"], printfulUrl: PRINTFUL_HOME },
  { id: "64", file: "birthday_vintage_hot_air_balloon", name: "Birthday - Hot Air Balloon", categories: ["birthday"], tags: ["cute","scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "65", file: "birthday_pirate_ship", name: "Birthday - Pirate Adventure", categories: ["birthday","birthday_boy"], tags: ["cute"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "66", file: "birthday_ballet_bunny", name: "Birthday - Ballet Bunny", categories: ["birthday","birthday_girl"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "67", file: "thank_you_olive_branch", name: "Thank You - Olive Branch", categories: ["thank_you"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "68", file: "just_because_bicycle_basket", name: "Just Because - Bicycle Basket", categories: ["just_because"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "69", file: "just_because_coastal_lighthouse", name: "Just Because - Coastal Lighthouse", categories: ["just_because"], tags: ["scenic"], recipients: ["dad"], printfulUrl: PRINTFUL_HOME },
  { id: "70", file: "just_because_coffee_date", name: "Just Because - Coffee Date", categories: ["just_because"], tags: ["cute"], recipients: ["partner","friend"], printfulUrl: PRINTFUL_HOME },
  { id: "71", file: "just_because_paper_airplane", name: "Just Because - Paper Airplane", categories: ["just_because"], tags: ["elegant"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "72", file: "just_because_potted_plants", name: "Just Because - Potted Plants", categories: ["just_because"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "73", file: "just_because_reading_cat", name: "Just Because - Reading Cat", categories: ["just_because"], tags: ["animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "74", file: "just_because_starry_camp", name: "Just Because - Starry Camp", categories: ["just_because"], tags: ["scenic"], recipients: ["dad"], printfulUrl: PRINTFUL_HOME },
  { id: "75", file: "just_because_sunflower_field", name: "Just Because - Sunflower Field", categories: ["just_because"], tags: ["floral","scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "76", file: "thank_you_citrus_grove", name: "Thank You - Citrus Grove", categories: ["thank_you"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "77", file: "thank_you_hedgehog_acorn", name: "Thank You - Hedgehog", categories: ["thank_you"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "78", file: "thank_you_honeybee", name: "Thank You - Honeybee", categories: ["thank_you"], tags: ["animals","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "79", file: "thank_you_otter_flower", name: "Thank You - Otter", categories: ["thank_you"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "80", file: "thank_you_rainbow_arch", name: "Thank You - Rainbow", categories: ["thank_you"], tags: ["cute"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "81", file: "thank_you_teapot_cozy", name: "Thank You - Teapot", categories: ["thank_you"], tags: ["elegant","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "82", file: "thank_you_wild_berries", name: "Thank You - Wild Berries", categories: ["thank_you"], tags: ["elegant","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "83", file: "just_because_vintage_rumor", name: "Just Because - Start a Rumor", categories: ["just_because"], tags: ["funny","vintage"], recipients: ["friend"], printfulUrl: PRINTFUL_HOME },
  { id: "84", file: "birthday_vintage_not_weird", name: "Birthday - Not Weird", categories: ["birthday"], tags: ["funny","vintage"], recipients: ["friend"], printfulUrl: PRINTFUL_HOME },
  { id: "85", file: "thank_you_vintage_real_pants", name: "Thank You - Real Pants", categories: ["thank_you"], tags: ["funny","vintage"], recipients: ["coworker"], printfulUrl: PRINTFUL_HOME },
  { id: "86", file: "just_because_vintage_replied_in_head", name: "Just Because - Replied in My Head", categories: ["just_because"], tags: ["funny","vintage"], recipients: ["friend"], printfulUrl: PRINTFUL_HOME },
  { id: "87", file: "congratulations_vintage_thaw_chicken", name: "Congratulations - Achieving Things", categories: ["congratulations"], tags: ["funny","vintage"], recipients: ["coworker"], printfulUrl: PRINTFUL_HOME },
  { id: "88", file: "birthday_vintage_wild_night", name: "Birthday - Wild Night", categories: ["birthday"], tags: ["funny","vintage"], recipients: ["friend"], printfulUrl: PRINTFUL_HOME },
  { id: "89", file: "thank_you_vintage_know_what_im_doing", name: "Thank You - Know What I'm Doing", categories: ["thank_you"], tags: ["funny","vintage"], recipients: ["coworker"], printfulUrl: PRINTFUL_HOME },
  { id: "90", file: "just_because_vintage_cancel_plans", name: "Just Because - Cancel Plans", categories: ["just_because"], tags: ["funny","vintage"], recipients: ["friend"], printfulUrl: PRINTFUL_HOME },
  { id: "91", file: "just_because_vintage_milk_it", name: "Just Because - Milk It", categories: ["just_because"], tags: ["funny","vintage"], recipients: ["friend"], printfulUrl: PRINTFUL_HOME },
  { id: "92", file: "congratulations_vintage_never_doubted", name: "Congratulations - Never Doubted You", categories: ["congratulations"], tags: ["funny","vintage"], recipients: ["coworker"], printfulUrl: PRINTFUL_HOME },
  { id: "93", file: "happy_holidays_snowy_cabin", name: "Happy Holidays - Snowy Cabin", categories: ["happy_holidays"], tags: ["scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "94", file: "happy_holidays_vintage_cocoa", name: "Happy Holidays - Hot Cocoa", categories: ["happy_holidays"], tags: ["funny","vintage"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "95", file: "new_year_gold_fireworks", name: "New Year - Gold Fireworks", categories: ["new_year"], tags: ["elegant"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "96", file: "valentines_day_love_letters", name: "Valentine's Day - Love Letters", categories: ["valentines_day"], tags: ["elegant","floral"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "97", file: "lunar_new_year_lanterns", name: "Lunar New Year - Red Lanterns", categories: ["lunar_new_year"], tags: ["scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "98", file: "st_patricks_day_shamrock_wreath", name: "St. Patrick's Day - Shamrock Wreath", categories: ["st_patricks_day"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "99", file: "passover_olive_branches", name: "Passover - Olive Branches", categories: ["passover"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "100", file: "easter_spring_bunny", name: "Easter - Spring Bunny", categories: ["easter"], tags: ["cute","animals","floral"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "101", file: "mothers_day_peony_bouquet", name: "Mother's Day - Peony Bouquet", categories: ["mothers_day"], tags: ["elegant","floral"], recipients: ["mom"], printfulUrl: PRINTFUL_HOME },
  { id: "102", file: "fathers_day_mountain_morning", name: "Father's Day - Mountain Morning", categories: ["fathers_day"], tags: ["scenic"], recipients: ["dad"], printfulUrl: PRINTFUL_HOME },
  { id: "103", file: "fourth_of_july_harbor_fireworks", name: "Fourth of July - Harbor Fireworks", categories: ["fourth_of_july"], tags: ["scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "104", file: "diwali_glowing_diyas", name: "Diwali - Glowing Diyas", categories: ["diwali"], tags: ["floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "105", file: "birthday_mcm_atomic_cake", name: "Birthday - Mid-Century Cake", categories: ["birthday"], tags: ["retro"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "106", file: "congratulations_mcm_cheers", name: "Congratulations - Mid-Century Cheers", categories: ["congratulations"], tags: ["retro"], recipients: ["coworker"], printfulUrl: PRINTFUL_HOME },
  { id: "107", file: "sympathy_mcm_doves", name: "Sympathy - Mid-Century Doves", categories: ["sympathy"], tags: ["retro","animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "108", file: "christmas_clothes_pin_reindeer", name: "Christmas - Clothespin Reindeer", categories: ["christmas"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "109", file: "valentines_hugging_otters", name: "Valentine's Day - Holding Hands", categories: ["valentines_day","anniversary"], tags: ["animals"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "110", file: "valentines_swans_love_you", name: "Valentine's Day - Swans", categories: ["valentines_day","anniversary"], tags: ["animals","scenic"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "111", file: "valentines_waffle_lot", name: "Valentine's Day - Waffle Lot", categories: ["valentines_day"], tags: ["funny","cute"], recipients: ["kids","partner"], printfulUrl: PRINTFUL_HOME },
  { id: "112", file: "valentines_mcm_be_mine", name: "Valentine's Day - Be Mine", categories: ["valentines_day"], tags: ["retro"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "113", file: "valentines_paper_hedgehogs", name: "Valentine's Day - Paper Hedgehogs", categories: ["valentines_day","anniversary"], tags: ["cute","animals"], recipients: ["kids","partner"], printfulUrl: PRINTFUL_HOME },
  { id: "114", file: "st_patricks_vintage_harp", name: "St. Patrick's Day - Vintage Harp", categories: ["st_patricks_day"], tags: ["vintage","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "115", file: "st_patricks_feeling_lucky_frog", name: "St. Patrick's Day - Feeling Lucky Frog", categories: ["st_patricks_day"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "116", file: "st_patricks_luck_of_the_irish", name: "St. Patrick's Day - Luck of the Irish", categories: ["st_patricks_day"], tags: ["animals","scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "117", file: "st_patricks_shamrock_on", name: "St. Patrick's Day - Shamrock On", categories: ["st_patricks_day"], tags: ["funny","retro"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "118", file: "st_patricks_lucky_me_stitch", name: "St. Patrick's Day - Lucky Me Cross-Stitch", categories: ["st_patricks_day"], tags: ["cute","vintage"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "119", file: "easter_hoppy_easter", name: "Easter - Hoppy Easter", categories: ["easter"], tags: ["funny","cute","retro"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "120", file: "mothers_day_super_mom", name: "Mother's Day - Super Mom", categories: ["mothers_day"], tags: ["funny","retro","floral"], recipients: ["mom"], printfulUrl: PRINTFUL_HOME },
  { id: "121", file: "fathers_day_rad_dad", name: "Father's Day - Rad Dad", categories: ["fathers_day"], tags: ["funny","retro"], recipients: ["dad"], printfulUrl: PRINTFUL_HOME },
  { id: "122", file: "fourth_of_july_popsicle", name: "Fourth of July - Popsicle", categories: ["fourth_of_july"], tags: ["funny","cute","retro"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "123", file: "christmas_merry_everything", name: "Christmas - Merry Everything", categories: ["christmas"], tags: ["funny","cute","retro"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "124", file: "congratulations_new_driver", name: "Congratulations - New Driver", categories: ["congratulations","other"], tags: ["funny","vintage"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "125", file: "new_year_gold_toast", name: "New Year - Gold Toast", categories: ["new_year"], tags: ["elegant","vintage"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "126", file: "new_year_groovy", name: "New Year - Groovy", categories: ["new_year"], tags: ["retro","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "127", file: "new_year_linocut_clock", name: "New Year - Linocut Clock", categories: ["new_year"], tags: ["vintage","elegant"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "128", file: "christmas_mid_century_dance", name: "Christmas - Mid-Century Dance", categories: ["christmas"], tags: ["retro","vintage"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "129", file: "new_year_mid_century_party", name: "New Year - Mid-Century Party", categories: ["new_year"], tags: ["retro","vintage"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "130", file: "new_year_watercolor_champagne", name: "New Year - Watercolor Champagne", categories: ["new_year"], tags: ["elegant","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "131", file: "new_year_travel_poster", name: "New Year - Travel Poster", categories: ["new_year"], tags: ["vintage","scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "132", file: "new_year_paper_cut_midnight", name: "New Year - Paper-Cut Midnight", categories: ["new_year"], tags: ["elegant","scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "133", file: "new_year_pixel_countdown", name: "New Year - Pixel Countdown", categories: ["new_year"], tags: ["retro","scenic"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "134", file: "new_year_neon_diner", name: "New Year - Neon Diner", categories: ["new_year"], tags: ["retro","vintage"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "135", file: "new_year_folk_art_birds", name: "New Year - Folk Art Birds", categories: ["new_year"], tags: ["floral","animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "136", file: "new_year_funny_cat", name: "New Year - Same Attitude Cat", categories: ["new_year"], tags: ["funny","vintage","animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "137", file: "new_year_corgi_party", name: "New Year - Corgi Party", categories: ["new_year"], tags: ["cute","animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "140", file: "valentines_mid_century_dance", name: "Valentine's Day - Mid-Century Dance", categories: ["valentines_day"], tags: ["retro","vintage"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "141", file: "valentines_folk_art_birds", name: "Valentine's Day - Folk Art Birds", categories: ["valentines_day"], tags: ["floral","animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "142", file: "valentines_paper_cut_hearts", name: "Valentine's Day - Paper-Cut Hearts", categories: ["valentines_day"], tags: ["elegant"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "143", file: "valentines_travel_poster", name: "Valentine's Day - Venice Travel Poster", categories: ["valentines_day"], tags: ["vintage","scenic"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "144", file: "valentines_watercolor_roses", name: "Valentine's Day - Watercolor Roses", categories: ["valentines_day","anniversary"], tags: ["elegant","floral"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "145", file: "valentines_corgi_love", name: "Valentine's Day - Corgi Love", categories: ["valentines_day"], tags: ["cute","animals"], recipients: ["kids"], printfulUrl: PRINTFUL_HOME },
  { id: "146", file: "valentines_pixel_controllers", name: "Valentine's Day - Player 2 Controllers", categories: ["valentines_day","anniversary"], tags: ["retro","cute"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "147", file: "valentines_neon_theater", name: "Valentine's Day - Neon Theater", categories: ["valentines_day"], tags: ["retro","vintage"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "148", file: "valentines_mid_century_scooter", name: "Valentine's Day - Mid-Century Scooter", categories: ["valentines_day"], tags: ["retro","vintage"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "149", file: "valentines_paper_cut_bouquet", name: "Valentine's Day - Paper-Cut Bouquet", categories: ["valentines_day"], tags: ["elegant","floral"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "150", file: "valentines_cozy_bistro", name: "Valentine's Day - Cozy Bistro", categories: ["valentines_day","just_because"], tags: ["scenic","elegant"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "151", file: "valentines_storybook_foxes", name: "Valentine's Day - Storybook Foxes", categories: ["valentines_day"], tags: ["cute","animals"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "152", file: "valentines_funny_basset", name: "Valentine's Day - I Tolerate You Most", categories: ["valentines_day","anniversary"], tags: ["funny","vintage","animals"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "153", file: "valentines_coral_brush_script", name: "Valentine's Day - Coral Brush Script", categories: ["valentines_day"], tags: ["elegant"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "154", file: "valentines_donut_change", name: "Valentine's Day - Donut Ever Change", categories: ["valentines_day","just_because"], tags: ["funny","cute"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "155", file: "valentines_owl_always_love", name: "Valentine's Day - Owl Always Love You", categories: ["valentines_day","anniversary"], tags: ["cute","funny","animals"], recipients: [], printfulUrl: PRINTFUL_HOME },
  { id: "156", file: "valentines_pb_and_j", name: "Valentine's Day - PB and J", categories: ["valentines_day","anniversary"], tags: ["cute","funny","retro"], recipients: ["partner","friend"], printfulUrl: PRINTFUL_HOME },
  { id: "157", file: "valentines_so_glad_its_you", name: "Valentine's Day - So Glad It's You", categories: ["valentines_day","anniversary"], tags: ["cute"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
  { id: "158", file: "valentines_vinyl_spin", name: "Valentine's Day - You Make My Heart Spin", categories: ["valentines_day","anniversary"], tags: ["retro"], recipients: ["partner"], printfulUrl: PRINTFUL_HOME },
];

// Occasions, shown as the first row of filter buttons. A card is filed under the
// most specific id (birthday_boy, christmas…); a group matches any of its subs.
export type Occasion = { id: string; label: string; sub?: { id: string; label: string }[] };
export const occasions: Occasion[] = [
  { id: "birthday", label: "Birthday", sub: [ { id: "birthday_boy", label: "For boys" }, { id: "birthday_girl", label: "For girls" } ] },
  { id: "thank_you", label: "Thank you" },
  { id: "congratulations", label: "Congratulations" },
  { id: "graduation", label: "Graduation" },
  { id: "anniversary", label: "Anniversary" },
  { id: "get_well", label: "Get well" },
  { id: "just_because", label: "Just because" },
  { id: "sympathy", label: "Sympathy" },
  // Cards for a moment too specific for the list (a new driver…); a card can be
  // filed here as well as under a broader occasion.
  { id: "other", label: "Other" },
  { id: "holidays", label: "Holidays", sub: [
    { id: "valentines_day", label: "Valentine's Day" },
    { id: "lunar_new_year", label: "Lunar New Year" },
    { id: "st_patricks_day", label: "St. Patrick's Day" },
    { id: "passover", label: "Passover" },
    { id: "easter", label: "Easter" },
    { id: "mothers_day", label: "Mother's Day" },
    { id: "fathers_day", label: "Father's Day" },
    { id: "fourth_of_july", label: "Fourth of July" },
    { id: "halloween", label: "Halloween" },
    { id: "diwali", label: "Diwali" },
    { id: "thanksgiving", label: "Thanksgiving" },
    { id: "hanukkah", label: "Hanukkah" },
    { id: "christmas", label: "Christmas" },
    { id: "happy_holidays", label: "Happy Holidays" },
    { id: "new_year", label: "New Year" },
  ] },
];

// Styles, the second row of filter buttons: what the card looks like.
export const styles: { id: string; label: string }[] = [
  { id: "funny", label: "Funny" },
  { id: "cute", label: "Cute" },
  { id: "elegant", label: "Elegant" },
  { id: "vintage", label: "Vintage" },
  { id: "retro", label: "Retro" },
  { id: "animals", label: "Animals" },
  { id: "floral", label: "Floral" },
  { id: "scenic", label: "Scenic" },
];

// Who it's for, the third row of filter buttons.
export const recipients: { id: string; label: string }[] = [
  { id: "kids", label: "Kids" },
  { id: "partner", label: "Partner" },
  { id: "mom", label: "Mom" },
  { id: "dad", label: "Dad" },
  { id: "friend", label: "Friend" },
  { id: "coworker", label: "Coworker" },
];

// Does a card belong to an occasion (or one of its subs)?
export function matchesOccasion(design: Design, occasionId: string): boolean {
  const group = occasions.find((o) => o.id === occasionId);
  const ids = [occasionId, ...(group?.sub?.map((s) => s.id) ?? [])];
  return design.categories.some((c) => ids.includes(c));
}

// Words a search can match: the name, its occasions and its styles.
const labelFor = new Map<string, string>([
  ...occasions.flatMap((o) => [[o.id, o.label] as [string, string], ...(o.sub ?? []).map((s) => [s.id, s.label] as [string, string])]),
  ...styles.map((s) => [s.id, s.label] as [string, string]),
  ...recipients.map((r) => [r.id, `for ${r.label}`] as [string, string]),
]);
// Lowercase, apostrophes dropped and other punctuation turned into spaces, so
// "mothers day" finds "Mother's Day" and "new driver" finds "New Driver!".
export function searchNormalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function searchText(design: Design): string {
  return searchNormalize(
    [design.name, frontText[design.id] ?? "", ...design.categories, ...design.tags, ...design.recipients]
      .map((w) => labelFor.get(w) ?? w)
      .join(" "),
  );
}

export function getDesign(id: string | null | undefined): Design | undefined {
  return designs.find((d) => d.id === id);
}

export function imageUrl(design: Design | undefined): string {
  return design ? `/img/${design.file}.webp` : PLACEHOLDER_IMAGE;
}

// The picture shown when a card's link is pasted into a message or post.
export function previewImageUrl(design: Design): string {
  return `/img/${design.file}.jpg`;
}

export function thumbUrl(design: Design): string {
  return `/img/thumbs/${design.file}.webp`;
}

// ---------------------------------------------------------------------------
// Aisle order: the grid is laid out like the card aisle at a drug store.
//  1. Holidays coming up soon, at the front (soonest holiday first).
//  2. The everyday sections, in this order: birthday, thank you,
//     congratulations, graduation, anniversary, get well, just because, sympathy. Graduation moves up
//     to the front during graduation season.
//  3. Holidays that are out of season, at the back (next one first).
// Inside each section the newest designs come first.

// Holidays that follow lunar / lunisolar calendars.
const LUNAR_NEW_YEAR: Record<number, string> = {
  2025: "01-29", 2026: "02-17", 2027: "02-06", 2028: "01-26", 2029: "02-13", 2030: "02-03",
};
const PASSOVER_START: Record<number, string> = {
  2025: "04-12", 2026: "04-01", 2027: "04-21", 2028: "04-10", 2029: "03-30", 2030: "04-17",
};
const DIWALI: Record<number, string> = {
  2025: "10-20", 2026: "11-08", 2027: "10-29", 2028: "10-17", 2029: "11-05", 2030: "10-26",
};
// First night of Hanukkah, which moves around with the Hebrew calendar.
const HANUKKAH_START: Record<number, string> = {
  2025: "12-14", 2026: "12-04", 2027: "12-24", 2028: "12-12", 2029: "12-01", 2030: "12-20",
};

// The nth occurrence of a weekday (0 = Sunday … 6 = Saturday) in a month (0-indexed).
function nthWeekday(year: number, monthIndex: number, weekday: number, n: number): Date {
  const first = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  return new Date(Date.UTC(year, monthIndex, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7));
}

// Western Easter Sunday (Anonymous Gregorian algorithm).
function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const dayOfMonth = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, dayOfMonth));
}

const day = (year: number, monthDay: string) => new Date(`${year}-${monthDay}T00:00:00Z`);
const DAY_MS = 24 * 60 * 60 * 1000;

// When each seasonal section is on the shelves in a given year: from `start`
// through `end`, the day it's for.
function seasons(year: number): { id: string; start: Date; end: Date }[] {
  const lunarNewYear = LUNAR_NEW_YEAR[year] ? day(year, LUNAR_NEW_YEAR[year]) : day(year, "02-01");
  const passover = PASSOVER_START[year] ? day(year, PASSOVER_START[year]) : day(year, "04-10");
  const easterDay = easter(year);
  const mothersDay = nthWeekday(year, 4, 0, 2);   // 2nd Sunday of May
  const fathersDay = nthWeekday(year, 5, 0, 3);   // 3rd Sunday of June
  const diwali = DIWALI[year] ? day(year, DIWALI[year]) : day(year, "10-28");
  const turkeyDay = nthWeekday(year, 10, 4, 4);   // 4th Thursday of November
  const hanukkah = HANUKKAH_START[year] ? day(year, HANUKKAH_START[year]) : day(year, "12-10");
  return [
    { id: "new_year", start: day(year - 1, "12-15"), end: day(year, "01-05") },
    { id: "lunar_new_year", start: new Date(lunarNewYear.getTime() - 30 * DAY_MS), end: new Date(lunarNewYear.getTime() + 3 * DAY_MS) },
    { id: "valentines_day", start: day(year, "01-15"), end: day(year, "02-14") },
    { id: "st_patricks_day", start: day(year, "02-18"), end: day(year, "03-17") },
    { id: "passover", start: new Date(passover.getTime() - 30 * DAY_MS), end: new Date(passover.getTime() + 7 * DAY_MS) },
    { id: "easter", start: new Date(easterDay.getTime() - 30 * DAY_MS), end: easterDay },
    { id: "mothers_day", start: new Date(mothersDay.getTime() - 30 * DAY_MS), end: mothersDay },
    { id: "graduation", start: day(year, "04-15"), end: day(year, "06-30") },
    { id: "fathers_day", start: new Date(fathersDay.getTime() - 30 * DAY_MS), end: fathersDay },
    { id: "fourth_of_july", start: day(year, "06-15"), end: day(year, "07-04") },
    { id: "halloween", start: day(year, "09-15"), end: day(year, "10-31") },
    { id: "diwali", start: new Date(diwali.getTime() - 30 * DAY_MS), end: new Date(diwali.getTime() + 2 * DAY_MS) },
    { id: "thanksgiving", start: day(year, "11-01"), end: turkeyDay },
    { id: "hanukkah", start: new Date(hanukkah.getTime() - 30 * DAY_MS), end: new Date(hanukkah.getTime() + 7 * DAY_MS) },
    { id: "christmas", start: day(year, "11-01"), end: day(year, "12-25") },
    { id: "happy_holidays", start: day(year, "11-01"), end: day(year, "12-31") },
  ];
}

const EVERYDAY = ["birthday", "birthday_boy", "birthday_girl", "thank_you", "congratulations", "graduation", "anniversary", "get_well", "just_because", "sympathy"];

// `today` is "YYYY-MM-DD". Returns the designs in aisle order.
export function aisleOrder(list: Design[], today: string): Design[] {
  let now = new Date(`${today}T00:00:00Z`);
  if (Number.isNaN(+now)) now = new Date(`${storeDate()}T00:00:00Z`); // a bad date: use today
  const year = now.getUTCFullYear();
  // This year's and next year's seasons, so late December can look ahead.
  const all = [...seasons(year), ...seasons(year + 1)];

  // For each seasonal section: in season now? and when is its next day?
  const rank = new Map<string, number>();
  const upcoming = (id: string) => all.filter((s) => s.id === id && s.end >= now).sort((a, b) => +a.end - +b.end)[0];
  const seasonal = [...new Set(all.map((s) => s.id))].map((id) => {
    const next = upcoming(id);
    return { id, inSeason: next.start <= now, end: next.end };
  });
  const front = seasonal.filter((s) => s.inSeason).sort((a, b) => +a.end - +b.end);
  const back = seasonal.filter((s) => !s.inSeason && s.id !== "graduation").sort((a, b) => +a.end - +b.end);
  const order = [
    ...front.map((s) => s.id),
    ...EVERYDAY.filter((id) => !front.some((s) => s.id === id)),
    ...back.map((s) => s.id),
  ];
  order.forEach((id, i) => rank.set(id, i));
  // A birthday design for boys or girls stays in the birthday section.
  for (const sub of ["birthday_boy", "birthday_girl"]) rank.set(sub, rank.get("birthday")!);

  const section = (d: Design) => Math.min(...d.categories.map((c) => rank.get(c) ?? order.length));
  return [...list].sort((a, b) => section(a) - section(b) || Number(b.id) - Number(a.id));
}

// The holidays (Holidays' subs), soonest first: in December, Christmas leads.
// `today` is "YYYY-MM-DD".
export function upcomingHolidays(today: string): { id: string; label: string }[] {
  let now = new Date(`${today}T00:00:00Z`);
  if (Number.isNaN(+now)) now = new Date(`${storeDate()}T00:00:00Z`);
  const all = [...seasons(now.getUTCFullYear()), ...seasons(now.getUTCFullYear() + 1)];
  const next = (id: string) => Math.min(...all.filter((s) => s.id === id && s.end >= now).map((s) => +s.end));
  const holidays = occasions.find((o) => o.id === "holidays")?.sub ?? [];
  return [...holidays].sort((a, b) => next(a.id) - next(b.id));
}

// Today's date where most visitors are (US Central), as "YYYY-MM-DD".
export function storeDate(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(date);
}

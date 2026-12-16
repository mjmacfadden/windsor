// The catalog of card designs. Ported from the `imagesData` array in the old scripts.js.
// Each design has a full-size image in public/img/<file>.jpg and a thumbnail in public/img/thumbs/<file>.jpg.

export type Design = {
  id: string;
  file: string;
  name: string;
  categories: string[];
  printfulUrl: string;
};

export const PRINTFUL_HOME = "https://windsorgreetings.printful.me/";

// Shown on the front of the card before a design is picked.
export const PLACEHOLDER_IMAGE = "/img/choose_a_design.jpg";

export const designs: Design[] = [
  { id: "1", file: "birthday_balloon_cake", name: "Birthday - Balloon Cake", categories: ["birthday","birthday_boy"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-balloon-cake" },
  { id: "2", file: "birthday_cupcake_cart", name: "Birthday - Cupcake Cart", categories: ["birthday","birthday_boy"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-cupcake-cart" },
  { id: "3", file: "birthday_cupcake_line_art", name: "Birthday - Cupcake Line Art", categories: ["birthday","birthday_girl"], printfulUrl: "https://windsorgreetings.printful.me/product/greeting-card" },
  { id: "4", file: "birthday_gift_box", name: "Birthday - Gift Box", categories: ["birthday"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-gift-box" },
  { id: "5", file: "birthday_happy_cake", name: "Birthday - Happy Cake", categories: ["birthday"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-happy-cake" },
  { id: "6", file: "birthday_owl", name: "Birthday - Owl", categories: ["birthday"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-owl" },
  { id: "7", file: "birthday_unicorn", name: "Birthday - Unicorn", categories: ["birthday"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-unicorn" },
  { id: "8", file: "birthday_wreath", name: "Birthday - Wreath", categories: ["birthday"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-wreath" },
  { id: "9", file: "halloween_jackolanterns", name: "Halloween - Jackolanterns", categories: ["halloween"], printfulUrl: "https://windsorgreetings.printful.me/product/greeting-card-67336ab02aa5c" },
  { id: "10", file: "halloween_haunted_hill", name: "Halloween - Haunted Hill", categories: ["halloween"], printfulUrl: "https://windsorgreetings.printful.me/product/halloween-haunted-hill" },
  { id: "11", file: "halloween_jackolantern_and_skull", name: "Halloween - Jackolantern and Skull", categories: ["halloween"], printfulUrl: "https://windsorgreetings.printful.me/product/halloween-jackolantern-and-skull" },
  { id: "12", file: "halloween_kitty", name: "Halloween - Kitty", categories: ["halloween"], printfulUrl: "https://windsorgreetings.printful.me/product/halloween-kitty" },
  { id: "13", file: "thank_you_bouquet", name: "Thank You - Bouquet", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-bouquet" },
  { id: "14", file: "thank_you_hand_heart", name: "Thank You - Hand Heart", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-hand-and-heart" },
  { id: "15", file: "thank_you_heart_and_roses", name: "Thank You - Heart and Roses", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-heart-and-roses" },
  { id: "16", file: "thank_you_watercolor_landscape", name: "Thank You - Watercolor Landscape", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-watercolor-landscape" },
  { id: "17", file: "thank_you_sun", name: "Thank You - Sun", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-sun" },
  { id: "18", file: "thank_you_sunrise", name: "Thank You - Sunrise", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-sunrise" },
  { id: "19", file: "thank_you_unicorn", name: "Thank You - Unicorn", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-unicorn" },
  { id: "20", file: "thank_you_elephant", name: "Thank You - Elephant", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-elephant" },
  { id: "21", file: "hanukkah_clay", name: "Hanukkah - Clay", categories: ["hanukkah"], printfulUrl: "https://windsorgreetings.printful.me/product/hanukkah-clay" },
  { id: "22", file: "hanukkah_snowy_menorah", name: "Hanukkah - Snowy Menorah", categories: ["hanukkah"], printfulUrl: "https://windsorgreetings.printful.me/product/hanukkah-snowy-menorah" },
  { id: "23", file: "christmas_vintage_vector", name: "Christmas - Vintage Vector", categories: ["christmas"], printfulUrl: "https://windsorgreetings.printful.me/product/christmas-vintage-vector" },
  { id: "24", file: "christmas_santa_cottage", name: "Christmas - Santa Cottage", categories: ["christmas"], printfulUrl: "https://windsorgreetings.printful.me/product/christmas-santa-cottage" },
  { id: "25", file: "thanksgiving_turkey_barrel", name: "Thanksgiving - Turkey Barrel", categories: ["thanksgiving"], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-barrel" },
  { id: "26", file: "thanksgiving_turkey_on_pumpkin", name: "Thanksgiving - Turkey on Pumpkin", categories: ["thanksgiving"], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-on-pumpkin" },
  { id: "27", file: "christmas_sleigh_and_cottage", name: "Christmas - Sleigh and Cottage", categories: ["christmas"], printfulUrl: "https://windsorgreetings.printful.me/product/chrismtas-sleigh-and-cottage" },
  { id: "28", file: "christmas_home_and_tree", name: "Christmas - Home and Tree", categories: ["christmas"], printfulUrl: "https://windsorgreetings.printful.me/product/christmas-home-and-tree" },
  { id: "29", file: "congrautlations_hands_up", name: "Congratulations - Hands Up", categories: ["congratulations"], printfulUrl: "https://windsorgreetings.printful.me/product/congratulations-hands-up" },
  { id: "30", file: "congratulations_sip_sip_hooray", name: "Congratulations - Sip Sip, Hooray", categories: ["congratulations"], printfulUrl: "https://windsorgreetings.printful.me/product/congratulations-sip-sip-hooray" },
  { id: "31", file: "graduation_congratulations_cap", name: "Graduation - Congratulations Cap", categories: ["graduation"], printfulUrl: "https://windsorgreetings.printful.me/product/graduation-congratulations-cap" },
  { id: "32", file: "thanksgiving_stoic_turkey", name: "Thanksgiving - Stoic Turkey", categories: ["thanksgiving"], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-stoic-turkey" },
  { id: "33", file: "thanksgiving_turkey_cornucopia", name: "Thanksgiving - Turkey Cornucopia", categories: ["thanksgiving"], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-cornucopia" },
  { id: "34", file: "congratulations_splat", name: "Congratulations - Splat", categories: ["congratulations"], printfulUrl: "https://windsorgreetings.printful.me/product/congratulations-splat" },
  { id: "36", file: "just_because_mouse", name: "Just Because - Mouse", categories: ["just_because"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-mouse" },
  { id: "37", file: "just_because_thinking_of_you_bear", name: "Just Because - Thinking of You Bear", categories: ["just_because"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-bear" },
  { id: "38", file: "just_because_house_on_a_hill", name: "Just Because - House On A Hill", categories: ["just_because"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-house-on-a-hill" },
  { id: "39", file: "just_because_thinking_of_you_couple", name: "Just Because - Thinking of You Couple", categories: ["just_because"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-thinking-of-you-couple" },
  { id: "40", file: "just_because_thinking_of_you_stars_and_sun", name: "Just Because - Thinking of You–– Stars and Sun", categories: ["just_because"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-thinking-of-you-stars-and-sun" },
  { id: "41", file: "thank_you_fox", name: "Thank You - Fox", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-fox" },
  { id: "42", file: "thank_you_cute_critters", name: "Thank You - Cute Critters", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-cute-critters" },
  { id: "43", file: "thank_you_critters", name: "Thank You - Critters", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-critters" },
  { id: "44", file: "thanksgiving_turkey_fence", name: "Thanksgiving - Turkey Fence", categories: ["thanksgiving"], printfulUrl: "https://windsorgreetings.printful.me/product/thanksgiving-turkey-fence" },
  { id: "45", file: "just_because_autumn_lake", name: "Just Because - Autumn Lake", categories: ["just_because"], printfulUrl: "https://windsorgreetings.printful.me/product/just-because-autumn-lake" },
  { id: "46", file: "thank_you_bouquet_and_sun", name: "Thank You - Bouquet and Sun", categories: ["thank_you"], printfulUrl: "https://windsorgreetings.printful.me/product/thank-you-bouquet-and-sun" },
  { id: "47", file: "sympathy_cherry_blossom", name: "Sympathy - Cherry Blossom", categories: ["sympathy"], printfulUrl: "https://windsorgreetings.printful.me/product/sympathy-cherry-blossom" },
  { id: "48", file: "birthday_party_sloth", name: "Birthday - Party Sloth", categories: ["birthday"], printfulUrl: "https://windsorgreetings.printful.me/product/party-like-a-sloth" },
  { id: "49", file: "birthday_dino_balloons", name: "Birthday - Dino Balloons", categories: ["birthday","birthday_boy"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-dino-balloons" },
  { id: "50", file: "birthday_baby_blue", name: "Birthday - Baby Blue", categories: ["birthday","birthday_boy"], printfulUrl: "https://windsorgreetings.printful.me/product/baby-blue" },
  { id: "51", file: "birthday_pink_wreath", name: "Birthday - Pink Wreath", categories: ["birthday","birthday_girl"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-pink-wreath" },
  { id: "52", file: "birthday_minimal_flowers", name: "Birthday - Minimal Flowers", categories: ["birthday","birthday_girl"], printfulUrl: "https://windsorgreetings.printful.me/product/birthday-minimal-flowers" },
  { id: "53", file: "just_because_hang_in_there", name: "Hang In There", categories: ["just_because"], printfulUrl: "https://windsorgreetings.printful.me/" },
  { id: "54", file: "sympathy_gentle_wildflowers", name: "Sympathy - Gentle Wildflowers", categories: ["sympathy"], printfulUrl: PRINTFUL_HOME },
  { id: "55", file: "graduation_soaring_stars", name: "Graduation - Soaring Stars", categories: ["graduation"], printfulUrl: PRINTFUL_HOME },
  { id: "56", file: "congratulations_champagne_toast", name: "Congratulations - Champagne Toast", categories: ["congratulations"], printfulUrl: PRINTFUL_HOME },
  { id: "57", file: "birthday_confetti_corgi", name: "Birthday - Confetti Corgi", categories: ["birthday"], printfulUrl: PRINTFUL_HOME },
  { id: "58", file: "birthday_space_rocket", name: "Birthday - Space Rocket", categories: ["birthday","birthday_boy"], printfulUrl: PRINTFUL_HOME },
  { id: "59", file: "birthday_wildflower_cake", name: "Birthday - Wildflower Cake", categories: ["birthday","birthday_girl"], printfulUrl: PRINTFUL_HOME },
  { id: "60", file: "birthday_disco_ball", name: "Birthday - Disco Ball", categories: ["birthday"], printfulUrl: PRINTFUL_HOME },
  { id: "61", file: "birthday_skateboard_pup", name: "Birthday - Skateboard Pup", categories: ["birthday","birthday_boy"], printfulUrl: PRINTFUL_HOME },
  { id: "62", file: "birthday_botanical_butterfly", name: "Birthday - Botanical Butterfly", categories: ["birthday","birthday_girl"], printfulUrl: PRINTFUL_HOME },
  { id: "63", file: "birthday_matcha_treat", name: "Birthday - Matcha & Cake", categories: ["birthday"], printfulUrl: PRINTFUL_HOME },
  { id: "64", file: "birthday_vintage_hot_air_balloon", name: "Birthday - Hot Air Balloon", categories: ["birthday"], printfulUrl: PRINTFUL_HOME },
  { id: "65", file: "birthday_pirate_ship", name: "Birthday - Pirate Adventure", categories: ["birthday","birthday_boy"], printfulUrl: PRINTFUL_HOME },
  { id: "66", file: "birthday_ballet_bunny", name: "Birthday - Ballet Bunny", categories: ["birthday","birthday_girl"], printfulUrl: PRINTFUL_HOME },
  { id: "67", file: "thank_you_olive_branch", name: "Thank You - Olive Branch", categories: ["thank_you"], printfulUrl: PRINTFUL_HOME },
];

export const categories: { id: string; label: string; sub?: { id: string; label: string }[] }[] = [
  { id: "birthday", label: "Birthday", sub: [ { id: "birthday_boy", label: "Boy" }, { id: "birthday_girl", label: "Girl" } ] },
  { id: "christmas", label: "Christmas" },
  { id: "congratulations", label: "Congratulations" },
  { id: "graduation", label: "Graduation" },
  { id: "halloween", label: "Halloween" },
  { id: "hanukkah", label: "Hanukkah" },
  { id: "just_because", label: "Just Because" },
  { id: "sympathy", label: "Sympathy" },
  { id: "thanksgiving", label: "Thanksgiving" },
  { id: "thank_you", label: "Thank You" },
];

export function getDesign(id: string | null | undefined): Design | undefined {
  return designs.find((d) => d.id === id);
}

export function imageUrl(design: Design | undefined): string {
  return design ? `/img/${design.file}.jpg` : PLACEHOLDER_IMAGE;
}

export function thumbUrl(design: Design): string {
  return `/img/thumbs/${design.file}.jpg`;
}

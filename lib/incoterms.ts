/* Incoterms® 2020 (ICC) data for /useful-info. Own summary, not the official rules text. */

export type Who = "seller" | "buyer" | "agreed"; // agreed: depends on the named place or the contract of carriage
type Bi = { en: string; ka: string };

/** Stops of the journey, in order; the diagram gives each an equal share of the width. */
export const STAGES: { icon: "factory" | "stamp" | "terminal" | "crane" | "ship" | "anchor" | "customs" | "home"; label: Bi }[] = [
  { icon: "factory", label: { en: "Seller’s premises", ka: "გამყიდველის საწყობი" } },
  { icon: "stamp", label: { en: "Export clearance", ka: "საექსპორტო გაფორმება" } },
  { icon: "terminal", label: { en: "Carrier / terminal", ka: "გადამზიდავი / ტერმინალი" } },
  { icon: "crane", label: { en: "Port of loading", ka: "დატვირთვის პორტი" } },
  { icon: "ship", label: { en: "Main carriage", ka: "ძირითადი გადაზიდვა" } },
  { icon: "anchor", label: { en: "Port of arrival", ka: "დანიშნულების პორტი" } },
  { icon: "customs", label: { en: "Import clearance", ka: "საიმპორტო გაფორმება" } },
  { icon: "home", label: { en: "Buyer’s premises", ka: "მყიდველის საწყობი" } },
];

export const TASKS: Bi[] = [
  { en: "Export packaging", ka: "საექსპორტო შეფუთვა" },
  { en: "Loading at the seller’s premises", ka: "დატვირთვა გამყიდველის საწყობში" },
  { en: "Export clearance", ka: "საექსპორტო საბაჟო გაფორმება" },
  { en: "Carriage to the port or terminal of departure", ka: "ტრანსპორტირება გამგზავრების პორტამდე ან ტერმინალამდე" },
  { en: "Loading on the main transport", ka: "ძირითად ტრანსპორტზე დატვირთვა" },
  { en: "Main carriage", ka: "ძირითადი გადაზიდვა" },
  { en: "Unloading at the port or terminal of arrival", ka: "გადმოტვირთვა დანიშნულების პორტში ან ტერმინალში" },
  { en: "Import clearance, duties and taxes", ka: "საიმპორტო გაფორმება, გადასახადები და მოსაკრებლები" },
  { en: "Delivery to the buyer’s premises", ka: "მიწოდება მყიდველის საწყობამდე" },
  { en: "Unloading at the final destination", ka: "გადმოტვირთვა საბოლოო დანიშნულების ადგილზე" },
];

const WHO: Record<string, Who> = { S: "seller", B: "buyer", A: "agreed" };
const tasks = (s: string) => [...s].map((c) => WHO[c]);

export type Term = {
  code: string; name: string; place: Bi; sea: boolean; summary: Bi; tip: Bi;
  who: Who[]; // one per TASKS entry
  insured: boolean; // the term obliges the seller to insure the cargo
  risk: number; cost: number; // % of the journey carried by the seller
};

// handover points on the journey: each stage is 12.5% wide, its middle is where the icon sits
const AT = { premises: 12.5, carrier: 31.25, quay: 43.75, onBoard: 50, arrivalPort: 68.75, destination: 93.75, unloaded: 100 };
const PLACE = { en: "named place", ka: "შეთანხმებული ადგილი" };
const DEST = { en: "named place of destination", ka: "შეთანხმებული დანიშნულების ადგილი" };
const PORT = { en: "named port of shipment", ka: "შეთანხმებული დატვირთვის პორტი" };
const PORT_TO = { en: "named port of destination", ka: "შეთანხმებული დანიშნულების პორტი" };

export const TERMS: Term[] = [
  { code: "EXW", name: "Ex Works", place: PLACE, sea: false, who: tasks("SBBBBBBBBB"), insured: false, risk: AT.premises, cost: AT.premises,
    summary: { en: "The seller only makes the goods available at its own premises. Everything after that, including loading and export clearance, is up to the buyer.", ka: "გამყიდველი ტვირთს მხოლოდ საკუთარ საწყობში ამზადებს გადასაცემად. ყველაფერი დანარჩენი, დატვირთვისა და საექსპორტო გაფორმების ჩათვლით, მყიდველის საზრუნავია." },
    tip: { en: "Check in advance that you can arrange export clearance in the seller’s country. If not, FCA is usually easier.", ka: "წინასწარ გადაამოწმეთ, შეძლებთ თუ არა ექსპორტის გაფორმებას გამყიდველის ქვეყანაში. თუ ვერა, FCA, როგორც წესი, უფრო მოსახერხებელია." } },
  { code: "FCA", name: "Free Carrier", place: PLACE, sea: false, who: tasks("SSSABBBBBB"), insured: false, risk: AT.carrier, cost: AT.carrier,
    summary: { en: "The seller clears the goods for export and hands them to the carrier chosen by the buyer, at the agreed place. The risk passes at that moment.", ka: "გამყიდველი აფორმებს ექსპორტს და ტვირთს შეთანხმებულ ადგილზე გადასცემს მყიდველის მიერ შერჩეულ გადამზიდავს. რისკიც სწორედ ამ დროს გადადის." },
    tip: { en: "A good fit for container shipments. Name the exact address: it decides who pays for getting the goods to the terminal.", ka: "კარგად ერგება საკონტეინერო გადაზიდვებს. მიუთითეთ ზუსტი მისამართი: მასზეა დამოკიდებული, ვინ იხდის ტერმინალამდე მიტანის ხარჯს." } },
  { code: "CPT", name: "Carriage Paid To", place: DEST, sea: false, who: tasks("SSSSSSABAB"), insured: false, risk: AT.carrier, cost: AT.arrivalPort,
    summary: { en: "The seller pays for carriage to the agreed destination, but the risk passes to the buyer earlier, when the goods are handed to the first carrier.", ka: "გამყიდველი იხდის ტრანსპორტირებას შეთანხმებულ ადგილამდე, მაგრამ რისკი მყიდველზე უფრო ადრე გადადის, როცა ტვირთი პირველ გადამზიდავს გადაეცემა." },
    tip: { en: "During the main carriage the risk is already yours as the buyer, so consider insuring the cargo.", ka: "ძირითადი გადაზიდვისას რისკი უკვე მყიდველისაა, ამიტომ იფიქრეთ ტვირთის დაზღვევაზე." } },
  { code: "CIP", name: "Carriage and Insurance Paid To", place: DEST, sea: false, who: tasks("SSSSSSABAB"), insured: true, risk: AT.carrier, cost: AT.arrivalPort,
    summary: { en: "The same as CPT, but the seller must also insure the cargo for the buyer’s benefit.", ka: "იგივეა, რაც CPT, მაგრამ გამყიდველი ვალდებულია, ტვირთი მყიდველის სასარგებლოდ დააზღვიოს კიდეც." },
    tip: { en: "Unless agreed otherwise, the seller buys broad cover (Institute Cargo Clauses A) for at least 110% of the contract value.", ka: "თუ სხვა რამეზე არ შეთანხმდით, გამყიდველი იძენს ფართო დაფარვას (Institute Cargo Clauses A), კონტრაქტის ღირებულების მინიმუმ 110%-ზე." } },
  { code: "DAP", name: "Delivered at Place", place: DEST, sea: false, who: tasks("SSSSSSSBSB"), insured: false, risk: AT.destination, cost: AT.destination,
    summary: { en: "The seller brings the goods to the agreed place, ready for unloading. Import clearance, duties and unloading are on the buyer.", ka: "გამყიდველს ტვირთი შეთანხმებულ ადგილამდე მიაქვს, გადმოსატვირთად მზად. საიმპორტო გაფორმება, გადასახადები და გადმოტვირთვა მყიდველს ეკისრება." },
    tip: { en: "Prepare the import documents early: a delay at customs is at the buyer’s cost.", ka: "საიმპორტო დოკუმენტები წინასწარ მოამზადეთ: საბაჟოზე დაყოვნების ხარჯი მყიდველისაა." } },
  { code: "DPU", name: "Delivered at Place Unloaded", place: DEST, sea: false, who: tasks("SSSSSSSBSS"), insured: false, risk: AT.unloaded, cost: AT.unloaded,
    summary: { en: "The seller delivers the goods and also unloads them at the agreed place. It is the only term where unloading at destination is the seller’s duty.", ka: "გამყიდველს ტვირთი შეთანხმებულ ადგილამდე მიაქვს და თავადვე გადმოტვირთავს. ეს ერთადერთი პირობაა, სადაც დანიშნულების ადგილზე გადმოტვირთვა გამყიდველს ევალება." },
    tip: { en: "DPU replaced DAT in the 2020 edition. Make sure the place has the equipment needed to unload.", ka: "2020 წლის რედაქციაში DPU-მ DAT ჩაანაცვლა. დარწმუნდით, რომ ადგილზე გადმოტვირთვისთვის საჭირო ტექნიკაა." } },
  { code: "DDP", name: "Delivered Duty Paid", place: DEST, sea: false, who: tasks("SSSSSSSSSB"), insured: false, risk: AT.destination, cost: AT.destination,
    summary: { en: "The seller takes care of everything up to the agreed place, including import clearance, duties and taxes. The buyer only unloads.", ka: "გამყიდველი შეთანხმებულ ადგილამდე ყველაფერს თავად აგვარებს, საიმპორტო გაფორმებისა და გადასახადების ჩათვლით. მყიდველს მხოლოდ გადმოტვირთვა რჩება." },
    tip: { en: "The seller must be able to clear imports in the buyer’s country. Agree separately on who pays VAT.", ka: "გამყიდველს მყიდველის ქვეყანაში იმპორტის გაფორმება უნდა შეეძლოს. დღგ-ის გადახდაზე ცალკე შეთანხმდით." } },
  { code: "FAS", name: "Free Alongside Ship", place: PORT, sea: true, who: tasks("SSSSBBBBBB"), insured: false, risk: AT.quay, cost: AT.quay,
    summary: { en: "The seller clears the goods for export and places them alongside the ship at the agreed port. Loading on board and everything after is on the buyer.", ka: "გამყიდველი აფორმებს ექსპორტს და ტვირთს შეთანხმებულ პორტში გემის გვერდით განათავსებს. გემზე დატვირთვა და შემდგომი ეტაპები მყიდველისაა." },
    tip: { en: "Mostly used for bulk and oversized cargo, not for containers.", ka: "ძირითადად ნაყარი და არაგაბარიტული ტვირთებისთვის გამოიყენება და არა კონტეინერებისთვის." } },
  { code: "FOB", name: "Free on Board", place: PORT, sea: true, who: tasks("SSSSSBBBBB"), insured: false, risk: AT.onBoard, cost: AT.onBoard,
    summary: { en: "The seller delivers the goods on board the ship chosen by the buyer. From that point the costs and the risk are the buyer’s.", ka: "გამყიდველი ტვირთს მყიდველის მიერ შერჩეულ გემზე ტვირთავს. ამ მომენტიდან ხარჯიც და რისკიც მყიდველისაა." },
    tip: { en: "For containers handed over at a terminal, FCA describes the handover more accurately.", ka: "ტერმინალში ჩაბარებული კონტეინერებისთვის გადაცემის მომენტს FCA უფრო ზუსტად აღწერს." } },
  { code: "CFR", name: "Cost and Freight", place: PORT_TO, sea: true, who: tasks("SSSSSSABBB"), insured: false, risk: AT.onBoard, cost: AT.arrivalPort,
    summary: { en: "The seller pays the sea freight to the port of destination, but the risk passes to the buyer once the goods are on board.", ka: "გამყიდველი იხდის საზღვაო ფრახტს დანიშნულების პორტამდე, მაგრამ რისკი მყიდველზე გემზე დატვირთვისთანავე გადადის." },
    tip: { en: "Insurance is not included. As the buyer carries the risk at sea, it is worth arranging it yourself.", ka: "დაზღვევა არ შედის. რადგან ზღვაზე რისკი მყიდველისაა, სჯობს, თავად იზრუნოთ მასზე." } },
  { code: "CIF", name: "Cost, Insurance and Freight", place: PORT_TO, sea: true, who: tasks("SSSSSSABBB"), insured: true, risk: AT.onBoard, cost: AT.arrivalPort,
    summary: { en: "The same as CFR, but the seller must also insure the cargo to the port of destination.", ka: "იგივეა, რაც CFR, მაგრამ გამყიდველი ვალდებულია, ტვირთი დანიშნულების პორტამდე დააზღვიოს კიდეც." },
    tip: { en: "The required cover is only the minimum (Institute Cargo Clauses C). Ask for broader cover if your cargo needs it.", ka: "სავალდებულო დაფარვა მინიმალურია (Institute Cargo Clauses C). საჭიროების შემთხვევაში მოითხოვეთ უფრო ფართო დაზღვევა." } },
];

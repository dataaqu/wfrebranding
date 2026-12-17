/* Container reference data for /useful-info. Representative figures as published by DSV (dsv.com, "Shipping container
   dimensions"); every owner's boxes differ slightly, which the page says. Two corrections to that source:
   - 40' HC reefer inner height is 2.55 m (DSV prints 2.40, which contradicts its own volume and door height; CMA CGM: 2.557).
   - 40' reefer door opening is left out (printed taller than the box is inside), and so is the 45' reefer (printed shorter than a 40'). */

type Bi = { en: string; ka: string };
export type Kind = "dry" | "reefer" | "opentop" | "flatrack" | "platform";
export type Spec = {
  id: string; size: string;
  ext: [number, number, number];      // outer L × W × H in metres (ISO 668), drives the drawing
  inner: [number, number, number?];   // usable L × W × H in metres
  door?: [number, number]; roof?: [number, number]; // opening, W × H and L × W
  volume?: number;                    // m³
  payload: number; tare: number;      // kg
};
export type ContainerType = { kind: Kind; name: Bi; use: Bi; specs: Spec[] };

const W = 2.438, H = 2.591, HC = 2.896, L20 = 6.058, L40 = 12.192, L45 = 13.716;

export const CONTAINERS: ContainerType[] = [
  { kind: "dry", name: { en: "Dry", ka: "სტანდარტული" },
    use: { en: "The most common type, for general cargo on pallets, in boxes or in bags. High Cube (HC) is about 30 cm taller inside, for light but bulky goods.", ka: "ყველაზე გავრცელებული ტიპი: პალეტებზე, ყუთებში ან ტომრებში შეფუთული ჩვეულებრივი ტვირთისთვის. High Cube (HC) შიგნიდან დაახლოებით 30 სმ-ით მაღალია და მსუბუქ, მოცულობით ტვირთს ერგება." },
    specs: [
      { id: "dry20", size: "20′", ext: [L20, W, H], inner: [5.9, 2.35, 2.39], door: [2.34, 2.28], volume: 33.2, payload: 25000, tare: 2300 },
      { id: "dry40", size: "40′", ext: [L40, W, H], inner: [12.03, 2.35, 2.39], door: [2.34, 2.28], volume: 67.7, payload: 27600, tare: 3750 },
      { id: "dry40hc", size: "40′ HC", ext: [L40, W, HC], inner: [12.03, 2.35, 2.7], door: [2.34, 2.58], volume: 76.4, payload: 28560, tare: 3940 },
      { id: "dry45hc", size: "45′ HC", ext: [L45, W, HC], inner: [13.56, 2.35, 2.7], door: [2.34, 2.58], volume: 86, payload: 27860, tare: 4820 },
    ] },
  { kind: "reefer", name: { en: "Reefer", ka: "რეფრიჟერატორი" },
    use: { en: "An insulated container with its own cooling unit, for food, medicines and other cargo that must stay at a set temperature.", ka: "თბოიზოლირებული კონტეინერი საკუთარი სამაცივრო აგრეგატით: სურსათის, მედიკამენტებისა და სხვა ტვირთისთვის, რომელსაც მუდმივი ტემპერატურა სჭირდება." },
    specs: [
      { id: "reefer20", size: "20′", ext: [L20, W, H], inner: [5.44, 2.29, 2.27], door: [2.23, 2.1], volume: 28.3, payload: 27400, tare: 3080 },
      { id: "reefer40", size: "40′", ext: [L40, W, H], inner: [11.56, 2.28, 2.25], volume: 59.3, payload: 27700, tare: 4800 },
      { id: "reefer40hc", size: "40′ HC", ext: [L40, W, HC], inner: [11.58, 2.29, 2.55], door: [2.29, 2.57], volume: 67.3, payload: 29520, tare: 4480 },
    ] },
  { kind: "opentop", name: { en: "Open top", ka: "ღია სახურავით" },
    use: { en: "A removable tarpaulin instead of a roof, for tall cargo or cargo that has to be loaded by crane from above.", ka: "სახურავის ნაცვლად მოსახსნელი ბრეზენტი აქვს: მაღალი ტვირთისთვის ან მაშინ, როცა ზემოდან, ამწით დატვირთვაა საჭირო." },
    specs: [
      { id: "ot20", size: "20′", ext: [L20, W, H], inner: [5.9, 2.35, 2.38], door: [2.34, 2.28], roof: [5.44, 2.23], volume: 32.5, payload: 28130, tare: 2350 },
      { id: "ot40", size: "40′", ext: [L40, W, H], inner: [12.03, 2.35, 2.38], door: [2.34, 2.29], roof: [11.57, 2.21], volume: 66.4, payload: 26630, tare: 3850 },
    ] },
  { kind: "flatrack", name: { en: "Flat rack", ka: "Flat rack" },
    use: { en: "No side walls or roof, for machinery, vehicles and oversized cargo. On collapsible models the end walls fold down, so empty units can be stacked.", ka: "გვერდითი კედლებისა და სახურავის გარეშე: დანადგარების, ტექნიკისა და არაგაბარიტული ტვირთისთვის. დასაკეც მოდელებზე ბოლო კედლები იკეცება და ცარიელი კონტეინერები ერთმანეთზე ეწყობა." },
    specs: [
      { id: "fr20", size: "20′", ext: [L20, W, H], inner: [5.64, 2.35, 2.35], payload: 30140, tare: 2360 },
      { id: "fr40", size: "40′", ext: [L40, W, H], inner: [11.66, 2.4, 2.14], payload: 40000, tare: 5000 },
    ] },
  { kind: "platform", name: { en: "Platform", ka: "პლატფორმა" },
    use: { en: "Only a reinforced floor, with no walls at all, for very heavy or oversized cargo that does not fit any other container.", ka: "მხოლოდ გამაგრებული იატაკი, კედლების გარეშე: ძალიან მძიმე ან არაგაბარიტული ტვირთისთვის, რომელიც სხვა კონტეინერში არ ეტევა." },
    specs: [
      { id: "pl20", size: "20′", ext: [L20, W, 0.37], inner: [6.06, 2.44], payload: 31260, tare: 2740 },
      { id: "pl40", size: "40′", ext: [L40, W, 0.61], inner: [12.19, 2.44], payload: 39300, tare: 5700 },
    ] },
];

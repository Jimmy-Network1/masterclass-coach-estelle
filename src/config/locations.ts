export interface CountryOption {
  code: string;
  name: string;
  dialCode: string;
  phoneLength?: number;
  cities: string[];
}

export const COUNTRIES_CATALOG: CountryOption[] = [
  {
    code: "CM",
    name: "Cameroun",
    dialCode: "+237",
    phoneLength: 9,
    cities: [
      "Douala",
      "Yaoundé",
      "Bafoussam",
      "Garoua",
      "Bamenda",
      "Limbé",
      "Buea",
      "Kribi",
      "Ngaoundéré",
      "Maroua",
      "Bertoua",
      "Ebolowa",
      "Dschang",
      "Kumba",
      "Autre ville",
    ],
  },
  {
    code: "CI",
    name: "Côte d'Ivoire",
    dialCode: "+225",
    phoneLength: 10,
    cities: ["Abidjan", "Bouaké", "Yamoussoukro", "San-Pédro", "Daloa", "Autre ville"],
  },
  {
    code: "GA",
    name: "Gabon",
    dialCode: "+241",
    cities: ["Libreville", "Port-Gentil", "Franceville", "Oyem", "Autre ville"],
  },
  {
    code: "CG",
    name: "Congo",
    dialCode: "+242",
    cities: ["Brazzaville", "Pointe-Noire", "Dolisie", "Autre ville"],
  },
  {
    code: "SN",
    name: "Sénégal",
    dialCode: "+221",
    phoneLength: 9,
    cities: ["Dakar", "Thiès", "Saint-Louis", "Touba", "Ziguinchor", "Autre ville"],
  },
  {
    code: "TG",
    name: "Togo",
    dialCode: "+228",
    cities: ["Lomé", "Sokodé", "Kara", "Autre ville"],
  },
  {
    code: "BJ",
    name: "Bénin",
    dialCode: "+229",
    cities: ["Cotonou", "Porto-Novo", "Parakou", "Abomey-Calavi", "Autre ville"],
  },
  {
    code: "FR",
    name: "France",
    dialCode: "+33",
    phoneLength: 9,
    cities: [
      "Paris / Île-de-France",
      "Lyon",
      "Marseille",
      "Toulouse",
      "Bordeaux",
      "Lille",
      "Nantes",
      "Autre ville",
    ],
  },
  {
    code: "BE",
    name: "Belgique",
    dialCode: "+32",
    cities: ["Bruxelles", "Liège", "Anvers", "Charleroi", "Autre ville"],
  },
  {
    code: "CH",
    name: "Suisse",
    dialCode: "+41",
    cities: ["Genève", "Lausanne", "Zurich", "Berne", "Autre ville"],
  },
  {
    code: "CA",
    name: "Canada",
    dialCode: "+1",
    cities: ["Montréal", "Québec", "Ottawa", "Toronto", "Autre ville"],
  },
  {
    code: "OTHER",
    name: "Autre pays",
    dialCode: "+",
    cities: ["Autre ville"],
  },
];

export function detectCameroonOperator(
  localDigits: string
): "ORANGE_MONEY" | "MTN_MOMO" | null {
  if (!/^6\d{8}$/.test(localDigits)) return null;
  const p3 = Number(localDigits.slice(0, 3));
  const p2 = Number(localDigits.slice(0, 2));
  if (p2 === 69 || (p3 >= 655 && p3 <= 659) || (p3 >= 686 && p3 <= 689)) {
    return "ORANGE_MONEY";
  }
  if (p2 === 67 || (p3 >= 650 && p3 <= 654) || (p3 >= 680 && p3 <= 683)) {
    return "MTN_MOMO";
  }
  return null;
}

/**
 * Données de départ de CinéTunis Rank.
 * Lancement : npm run db:seed  (ou automatiquement après « npm run db:reset »)
 *
 * - Œuvres, personnes, durées, épisodes et affiches : informations publiques de TMDB (themoviedb.org).
 *   Les synopsis sont rédigés pour le projet.
 * - Utilisateurs, notes et avis : fictifs, pour la démonstration.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, Genre, RolePersonne, TypeOeuvre } from "@prisma/client";

const prisma = new PrismaClient();
const AFFICHE = "https://image.tmdb.org/t/p/w342/";
const PHOTO = "https://image.tmdb.org/t/p/w185/";
const FOND = "https://image.tmdb.org/t/p/w1280/";

// ---------- Personnes ----------
// La clé courte sert seulement à relier les données dans ce fichier.
const personnes: Record<string, { prenom: string; nom: string; role: RolePersonne; photo?: string }> = {
  benhania: { prenom: "Kaouther", nom: "Ben Hania", role: "REALISATEUR" },
  benattia: { prenom: "Mohamed", nom: "Ben Attia", role: "REALISATEUR" },
  boughedir: { prenom: "Férid", nom: "Boughedir", role: "REALISATEUR" },
  tlatli: { prenom: "Moufida", nom: "Tlatli", role: "REALISATEUR" },
  lbouzid: { prenom: "Leyla", nom: "Bouzid", role: "REALISATEUR" },
  bouchnak: { prenom: "Abdelhamid", nom: "Bouchnak", role: "REALISATEUR" },
  essid: { prenom: "Slaheddine", nom: "Essid", role: "REALISATEUR" },
  fehri: { prenom: "Sami", nom: "Fehri", role: "REALISATEUR" },
  oueslati: { prenom: "Lassaad", nom: "Oueslati", role: "REALISATEUR" },
  fazaa: { prenom: "Taher", nom: "Fazaa", role: "REALISATEUR" },
  belkadhi: { prenom: "Néjib", nom: "Belkadhi", role: "REALISATEUR" },
  boujemaa: { prenom: "Hinde", nom: "Boujemaa", role: "REALISATEUR" },
  chebbi: { prenom: "Youssef", nom: "Chebbi", role: "REALISATEUR" },
  labidi: { prenom: "Manele", nom: "Labidi", role: "REALISATEUR" },
  jemni: { prenom: "Saoussen", nom: "Jemni", role: "REALISATEUR" },

  sabry: { prenom: "Hend", nom: "Sabry", role: "ACTEUR", photo: "o8Cn0nzoUpsA6d8dORsZJWGVTCB.jpg" },
  mastoura: { prenom: "Majd", nom: "Mastoura", role: "ACTEUR", photo: "thTcznNzdzfomVh5OV9TOSUs5ft.jpg" },
  karoui: { prenom: "Nour", nom: "Karoui", role: "ACTEUR", photo: "pm7dCKouXzYXfkjLPdnyZz9Fgku.jpg" },
  matar: { prenom: "Ichraq", nom: "Matar", role: "ACTEUR", photo: "wGrZJ8CFsljgBQIeZagCqkIH4md.jpg" },
  mahayni: { prenom: "Yahya", nom: "Mahayni", role: "ACTEUR" },
  ferjani: { prenom: "Mariam", nom: "Al Ferjani", role: "ACTEUR" },
  medhaffer: { prenom: "Baya", nom: "Medhaffer", role: "ACTEUR" },
  riahi: { prenom: "Rim", nom: "Riahi", role: "ACTEUR" },
  haddaoui: { prenom: "Fethi", nom: "Haddaoui", role: "ACTEUR" },
  touati: { prenom: "Kamel", nom: "Touati", role: "ACTEUR" },
  noureddine: { prenom: "Mouna", nom: "Noureddine", role: "ACTEUR" },
  chaari: { prenom: "Sofiene", nom: "Chaari", role: "ACTEUR" },
  farahani: { prenom: "Golshifteh", nom: "Farahani", role: "ACTEUR" },
  bettouhami: { prenom: "Assem", nom: "Bettouhami", role: "ACTEUR" },
};

// ---------- Œuvres ----------
type OeuvreSeed = {
  titre: string;
  titreOriginal?: string;
  type: TypeOeuvre;
  annee: number;
  genre: Genre;
  duree?: number; // films
  episodes?: number; // séries
  realisateur: keyof typeof personnes;
  affiche?: string;
  fond?: string;
  synopsis: string;
  acteurs?: [keyof typeof personnes, string | null][];
  notes: number[]; // une note par utilisateur de démo (fictif)
};

const oeuvres: OeuvreSeed[] = [
  // ----- Films -----
  {
    titre: "Les Filles d'Olfa", titreOriginal: "بنات ألفة", type: "FILM", annee: 2023, genre: "DOCUMENTAIRE", duree: 107,
    realisateur: "benhania", affiche: "pEP7n1xxaDTlRIz2dk1VG4XnaVq.jpg", fond: "k7bPM2CFFpJfGgSmY1B9EG9xmnI.jpg",
    synopsis: "Olfa, mère tunisienne de quatre filles, voit ses deux aînées disparaître. Pour raconter leur histoire, la réalisatrice réunit Olfa, ses deux cadettes et des actrices qui jouent les absentes, entre documentaire et reconstitution.",
    acteurs: [["sabry", "Olfa"], ["karoui", "Rahma"], ["matar", "Ghofrane"], ["mastoura", "Les hommes"]],
    notes: [5, 5, 5, 5, 4, 5],
  },
  {
    titre: "L'Homme qui a vendu sa peau", titreOriginal: "الرجل الذي باع ظهره", type: "FILM", annee: 2020, genre: "DRAME", duree: 100,
    realisateur: "benhania", affiche: "z1SqaUSnqyErW9LODLlRDkmhMkh.jpg",
    synopsis: "Sam Ali, jeune Syrien réfugié au Liban, accepte qu'un artiste contemporain célèbre tatoue une œuvre sur son dos. Devenu lui-même une œuvre d'art exposée, il obtient le visa qui lui permet de rejoindre l'Europe.",
    acteurs: [["mahayni", "Sam Ali"]],
    notes: [5, 4, 5, 5, 4, 5],
  },
  {
    titre: "Hedi", titreOriginal: "نحبك هادي", type: "FILM", annee: 2016, genre: "DRAME", duree: 93,
    realisateur: "benattia", affiche: "iHpLjUjuvgok2wrlRsUjnuIMyT8.jpg",
    synopsis: "Hedi, jeune homme réservé de Kairouan, s'apprête à épouser la femme choisie par sa mère. Envoyé à Mahdia pour son travail quelques jours avant le mariage, il rencontre Rim, une animatrice libre et indépendante.",
    acteurs: [["mastoura", "Hedi"]],
    notes: [4, 5, 4, 4, 5, 4],
  },
  {
    titre: "Halfaouine, l'enfant des terrasses", titreOriginal: "عصفور السطح", type: "FILM", annee: 1990, genre: "DRAME", duree: 95,
    realisateur: "boughedir", affiche: "9Jh9fEn9OqS4RKPOZbWYKLfFGvB.jpg",
    synopsis: "Dans le quartier populaire de Halfaouine, à Tunis, Noura, un garçon de douze ans, accompagne encore sa mère au hammam des femmes. Mais il grandit, et le passage vers le monde des hommes approche.",
    notes: [4, 5, 4, 4, 4, 5],
  },
  {
    titre: "Les Silences du palais", titreOriginal: "صمت القصور", type: "FILM", annee: 1994, genre: "DRAME", duree: 124,
    realisateur: "tlatli", affiche: "c8QQRaI3k3LNUqYKmlKldhLpgYK.jpg",
    synopsis: "Alia, chanteuse de vingt-cinq ans, revient au palais beylical où elle a grandi parmi les servantes. Les souvenirs de son enfance et de sa mère remontent, à la veille de l'indépendance de la Tunisie.",
    acteurs: [["sabry", "Alia jeune"]],
    notes: [5, 4, 5, 4, 5, 4],
  },
  {
    titre: "À peine j'ouvre les yeux", type: "FILM", annee: 2015, genre: "DRAME", duree: 102,
    realisateur: "lbouzid", affiche: "e2sfvGphob8sw46CgwIr2jvzCOr.jpg",
    synopsis: "Tunis, été 2010, quelques mois avant la révolution. Farah, dix-huit ans, vient d'avoir son bac et chante dans un groupe de rock engagé, malgré l'inquiétude de sa mère qui connaît les risques.",
    acteurs: [["medhaffer", "Farah"]],
    notes: [4, 4, 5, 4, 4, 4],
  },
  {
    titre: "La Belle et la Meute", titreOriginal: "على كف عفريت", type: "FILM", annee: 2017, genre: "DRAME", duree: 100,
    realisateur: "benhania", affiche: "fTCDcLtRUp2BRSwHbyevWKb0XqE.jpg",
    synopsis: "Après une soirée étudiante, Mariam vit une agression. Commence alors une longue nuit pendant laquelle elle se bat, d'un commissariat à un hôpital, pour faire reconnaître ses droits.",
    acteurs: [["ferjani", "Mariam"]],
    notes: [4, 4, 4, 5, 4, 3],
  },
  {
    titre: "Dachra", titreOriginal: "دشرة", type: "FILM", annee: 2018, genre: "THRILLER", duree: 113,
    realisateur: "bouchnak", affiche: "s6PH8SoCFMbZ4DO9yWYPwqDg70b.jpg",
    synopsis: "Trois étudiants en journalisme enquêtent sur une ancienne affaire de sorcellerie. Leurs recherches les mènent dans un village isolé dont les habitants cachent un terrible secret.",
    notes: [4, 4, 4, 4, 5, 3],
  },
  {
    titre: "Bastardo", titreOriginal: "باستاردو", type: "FILM", annee: 2013, genre: "DRAME", duree: 106,
    realisateur: "belkadhi", affiche: "39l5wVkgS6UpitvqQ1N3zjq1MCh.jpg",
    synopsis: "Mohsen, enfant trouvé surnommé « Bastardo », a toujours été le souffre-douleur de son quartier. Le jour où il accepte d'installer une antenne-relais sur son toit, il gagne soudain argent et pouvoir.",
    notes: [4, 3, 4, 4, 3, 4],
  },
  {
    titre: "Noura rêve", titreOriginal: "نورة تحلم", type: "FILM", annee: 2019, genre: "DRAME", duree: 90,
    realisateur: "boujemaa", affiche: "yqtRRW6jsCtQL9Z5z7R1LFDUuZJ.jpg",
    synopsis: "Noura, mère de trois enfants, attend que son divorce soit prononcé pour vivre avec l'homme qu'elle aime. Mais son mari, en prison, est libéré plus tôt que prévu.",
    acteurs: [["sabry", "Noura"]],
    notes: [4, 4, 3, 4, 4],
  },
  {
    titre: "Ashkal, l'enquête de Tunis", titreOriginal: "أشكال", type: "FILM", annee: 2022, genre: "THRILLER", duree: 92,
    realisateur: "chebbi", affiche: "oajS3gzuVvGAAlZLpl6dNEbOrZ.jpg",
    synopsis: "Dans les Jardins de Carthage, quartier aux chantiers abandonnés, deux policiers découvrent un corps calciné. D'autres immolations suivent, et l'enquête prend une tournure mystérieuse.",
    notes: [4, 4, 4, 3],
  },
  {
    titre: "Mon cher enfant", titreOriginal: "ولدي", type: "FILM", annee: 2018, genre: "DRAME", duree: 100,
    realisateur: "benattia", affiche: "jH9pjdbXrsIJVMBQzRL8JXQrKgv.jpg",
    synopsis: "Riadh, bientôt à la retraite, consacre sa vie à son fils unique Sami, qui prépare le bac. Un jour, Sami disparaît sans prévenir, et son père part à sa recherche.",
    notes: [4, 5, 4, 4],
  },
  {
    titre: "Le Challat de Tunis", titreOriginal: "شلاط تونس", type: "FILM", annee: 2014, genre: "COMEDIE", duree: 90,
    realisateur: "benhania", affiche: "eg4vtiL1vXcVMCb5ty548QonKtp.jpg",
    synopsis: "En 2003, une rumeur parcourt Tunis : un homme à moto balafrerait les fesses des femmes avec une lame. Des années plus tard, la réalisatrice part sur les traces de ce mystérieux « Challat ».",
    notes: [3, 4, 3, 4],
  },
  {
    titre: "Un divan à Tunis", type: "FILM", annee: 2019, genre: "COMEDIE", duree: 88,
    realisateur: "labidi", affiche: "1sBMFQhT3UkO3GjLsUDZT5O3aOb.jpg",
    synopsis: "Après des années à Paris, Selma, psychanalyste, ouvre son cabinet dans une banlieue populaire de Tunis, juste après la révolution. Les patients affluent, entre méfiance et besoin de parler.",
    acteurs: [["farahani", "Selma"], ["mastoura", null]],
    notes: [4, 3, 4, 3, 4],
  },

  // ----- Séries -----
  {
    titre: "Nouba", titreOriginal: "نوبة", type: "SERIE", annee: 2019, genre: "DRAME", episodes: 50,
    realisateur: "bouchnak", affiche: "euokggH1OLwjLG5EhoqyZvx0h7x.jpg",
    synopsis: "Dans le Tunis des années 1990, plongée dans le monde du mezoued et des cabarets populaires, entre musique, rivalités et destins brisés.",
    acteurs: [["riahi", "Najwa"], ["bettouhami", "Karim"], ["haddaoui", "Ridha Dandi"], ["touati", "Omran Bradaris"]],
    notes: [5, 5, 4, 5, 5, 4],
  },
  {
    titre: "Choufli Hal", titreOriginal: "شوفلي حل", type: "SERIE", annee: 2005, genre: "COMEDIE", episodes: 135,
    realisateur: "essid", affiche: "d4gDRtKMb4IUnLamU7P2hJiw50s.jpg",
    synopsis: "Sitcom culte autour de la famille Labiedh, de ses voisins et de leurs quiproquos du quotidien. Une série que plusieurs générations de Tunisiens connaissent par cœur.",
    acteurs: [["touati", "Slimane Labiedh"], ["noureddine", "Fadhila"], ["chaari", "Sboui"]],
    notes: [5, 5, 4, 5, 4, 5],
  },
  {
    titre: "Awled Moufida", type: "SERIE", annee: 2015, genre: "DRAME", episodes: 80,
    realisateur: "fehri", affiche: "3EJMPCrz3JUTZRVoJ1ZhtlJJ7F1.jpg",
    synopsis: "Drame familial qui suit les fils de Moufida, partagés entre ambitions, conflits et dérives, dans une Tunisie contemporaine sans concessions.",
    notes: [4, 4, 5, 4, 4, 5],
  },
  {
    titre: "Harga", titreOriginal: "حرقة", type: "SERIE", annee: 2021, genre: "DRAME", episodes: 40,
    realisateur: "oueslati", affiche: "cB7PX8b38epzxzZTZCAYX6xtvTh.jpg",
    synopsis: "Le parcours de Tunisiens qui tentent la traversée clandestine de la Méditerranée vers l'Italie, et le prix que paient ceux qui partent comme ceux qui restent.",
    notes: [4, 4, 4, 5, 4, 4],
  },
  {
    titre: "Maktoub", titreOriginal: "مكتوب", type: "SERIE", annee: 2008, genre: "DRAME", episodes: 98,
    realisateur: "fazaa", affiche: "giqoluvTTTy5A2h9mGiMTUMsSZr.jpg",
    synopsis: "Saga familiale où se croisent amours, secrets et rivalités, suivie pendant plusieurs Ramadans par des millions de téléspectateurs.",
    notes: [4, 4, 4, 4, 4, 4],
  },
  {
    titre: "Nsibti Laaziza", titreOriginal: "نسيبتي العزيزة", type: "SERIE", annee: 2010, genre: "COMEDIE", episodes: 143,
    realisateur: "essid", affiche: "plbnc0pDpd7a9GpoETOaBIYksr1.jpg",
    synopsis: "Comédie familiale autour de Hayet et de son entourage, où les relations avec la belle-famille tournent souvent à la catastrophe.",
    notes: [4, 4, 3, 4, 4, 4],
  },
  {
    titre: "Fallujah", titreOriginal: "فلوجة", type: "SERIE", annee: 2023, genre: "DRAME", episodes: 38,
    realisateur: "jemni", affiche: "5x6d2d426ydDiisBVtIuoG5dxSX.jpg",
    synopsis: "Dans un lycée, des élèves et leurs professeurs font face à la violence, à la drogue et aux difficultés sociales.",
    acteurs: [["riahi", null]],
    notes: [3, 4, 3],
  },
  {
    titre: "Ken Ya Makenech", type: "SERIE", annee: 2021, genre: "COMEDIE", episodes: 30,
    realisateur: "bouchnak", affiche: "xL3VRL08wJLNgSwWQ5CkmAiUktT.jpg",
    synopsis: "Série fantastique et comique qui revisite les contes et les légendes, dans un royaume imaginaire.",
    // Seulement 2 avis : cette œuvre n'apparaît pas dans le classement (BF-07, minimum 3 avis).
    notes: [4, 3],
  },
];

// ---------- Utilisateurs de démo ----------
const pseudos = ["Sarra_T", "Youssef.B", "Ines92", "Amine", "Mehdi_K", "Nour.H"];

const commentaires: Record<number, string[]> = {
  5: ["Un chef-d'œuvre, à voir absolument.", "Bouleversant du début à la fin.", "Excellent, je l'ai recommandé à toute ma famille.", "Une des meilleures œuvres tunisiennes."],
  4: ["Très bien, quelques longueurs mais je recommande.", "Belle réalisation et très bons acteurs.", "J'ai passé un très bon moment.", "Très réussi, l'histoire est prenante."],
  3: ["Correct, sans plus.", "Intéressant mais un peu inégal.", "Quelques bons moments, mais j'attendais mieux."],
  2: ["Décevant, l'histoire ne m'a pas accroché."],
  1: ["Je n'ai pas aimé du tout."],
};

async function main() {
  // Avec Docker, le seed est lancé à chaque démarrage du conteneur de l'API :
  // SEED_SI_VIDE=true évite d'effacer les données (avis, comptes créés…) si la base est déjà remplie.
  if (process.env.SEED_SI_VIDE === "true" && (await prisma.oeuvre.count()) > 0) {
    console.log("La base contient déjà des données : seed ignoré.");
    return;
  }

  console.log("Nettoyage de la base…");
  await prisma.watchlist.deleteMany();
  await prisma.avis.deleteMany();
  await prisma.oeuvreActeur.deleteMany();
  await prisma.oeuvre.deleteMany();
  await prisma.personne.deleteMany();
  await prisma.utilisateur.deleteMany();

  console.log("Personnes…");
  const ids: Record<string, number> = {};
  for (const [cle, p] of Object.entries(personnes)) {
    const cree = await prisma.personne.create({
      data: { prenom: p.prenom, nom: p.nom, role: p.role, photoUrl: p.photo ? PHOTO + p.photo : null },
    });
    ids[cle] = cree.id;
  }

  console.log("Utilisateurs…");
  const motDePasseUser = await bcrypt.hash(process.env.SEED_USER_PASSWORD ?? "User123!", 10);
  await prisma.utilisateur.create({
    data: {
      email: process.env.SEED_ADMIN_EMAIL ?? "admin@cinetunis.test",
      pseudo: "admin",
      motDePasse: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD ?? "Admin123!", 10),
      role: "ADMIN",
    },
  });
  const utilisateurs = [];
  for (const pseudo of pseudos) {
    const email = `${pseudo.toLowerCase().replace(/[^a-z0-9]/g, "")}@cinetunis.test`;
    utilisateurs.push(await prisma.utilisateur.create({ data: { email, pseudo, motDePasse: motDePasseUser } }));
  }

  console.log("Œuvres, distribution et avis…");
  for (const [i, o] of oeuvres.entries()) {
    const oeuvre = await prisma.oeuvre.create({
      data: {
        titre: o.titre,
        titreOriginal: o.titreOriginal,
        type: o.type,
        annee: o.annee,
        genre: o.genre,
        synopsis: o.synopsis,
        dureeMinutes: o.type === "FILM" ? o.duree : null,
        nbEpisodes: o.type === "SERIE" ? o.episodes : null,
        afficheUrl: o.affiche ? AFFICHE + o.affiche : null,
        imageFondUrl: o.fond ? FOND + o.fond : null,
        realisateurId: ids[o.realisateur],
        acteurs: { create: (o.acteurs ?? []).map(([cle, personnage]) => ({ personneId: ids[cle], personnage })) },
      },
    });

    for (const [u, note] of o.notes.entries()) {
      const choix = commentaires[note];
      await prisma.avis.create({
        data: {
          note,
          commentaire: choix[(i + u) % choix.length],
          utilisateurId: utilisateurs[u].id,
          oeuvreId: oeuvre.id,
          dateCreation: new Date(Date.UTC(2026, 9, 1 + ((i * 3 + u * 5) % 55))), // octobre-novembre 2026
        },
      });
    }
  }

  console.log("Watchlist de démo…");
  const premieres = await prisma.oeuvre.findMany({ take: 3, orderBy: { id: "desc" } });
  for (const o of premieres) {
    await prisma.watchlist.create({ data: { utilisateurId: utilisateurs[0].id, oeuvreId: o.id } });
  }

  const [nbO, nbP, nbU, nbA] = await Promise.all([
    prisma.oeuvre.count(), prisma.personne.count(), prisma.utilisateur.count(), prisma.avis.count(),
  ]);
  console.log(`Terminé : ${nbO} œuvres, ${nbP} personnes, ${nbU} utilisateurs, ${nbA} avis.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

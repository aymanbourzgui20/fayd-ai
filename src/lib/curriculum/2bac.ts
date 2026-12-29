import type {
  ChapterModule,
  ExerciseItem,
  FlashcardState,
  LearningProgress,
  Subject,
  Track,
} from "@/lib/types";

export const CURRICULUM_2BAC: ChapterModule[] = [
  {
    id: "math-limites",
    subject: "Mathématiques",
    title: "Limites et continuité",
    tracks: ["PC", "SM"],
    estimatedMinutes: 20,
    overview:
      "Comprendre les formes indéterminées, la continuité en un point et l'utilisation du théorème des valeurs intermédiaires.",
    pitfall:
      "Oublier de vérifier la stricte monotonie avant de conclure à l'unicité d'une solution avec le TVI.",
    lessonSections: [
      {
        title: "Continuité et prolongement",
        summary:
          "Une fonction f est continue en x0 si lim(x→x0) f(x) = f(x0). Si la limite finie existe sans que f(x0) soit définie, on peut prolonger f par continuité en posant f(x0) = l.",
        formula: "$$\\lim_{x \\to x_0} f(x) = f(x_0)$$",
        example:
          "Pour $f(x) = \\frac{x^2 - 4}{x - 2}$ ($x \\neq 2$), on simplifie par $(x - 2)$ pour obtenir $\\lim_{x \\to 2} f(x) = 4$.",
      },
      {
        title: "Limites trigonométriques et usuelles",
        summary:
          "Face à une forme indéterminée 0/0 avec du sinus ou du cosinus, ramène l'expression aux limites de référence autour de 0.",
        formula:
          "$$\\lim_{x \\to 0} \\frac{\\sin(ax)}{x} = a \\qquad \\text{et} \\qquad \\lim_{x \\to 0} \\frac{1 - \\cos x}{x^2} = \\frac{1}{2}$$",
      },
      {
        title: "Théorème des valeurs intermédiaires (TVI)",
        summary:
          "Si f est continue et strictement monotone sur [a, b], alors pour tout k compris entre f(a) et f(b), l'équation f(x) = k admet une unique solution dans [a, b].",
        formula:
          "$$f(a) \\cdot f(b) < 0 \\implies \\exists !\\,\\alpha \\in ]a, b[,\\; f(\\alpha) = 0$$",
      },
    ],
    cards: [
      {
        id: "card-math-lim-1",
        prompt: "Quelle est la limite de $\\frac{\\sin(ax)}{x}$ quand $x \\to 0$ ?",
        answer: "$\\lim_{x \\to 0} \\frac{\\sin(ax)}{x} = a$ (pour tout réel $a$).",
        tip: "Multiplie et divise par $a$ pour faire apparaître $\\frac{\\sin(u)}{u}$.",
      },
      {
        id: "card-math-lim-2",
        prompt:
          "Quelles sont les deux conditions pour garantir l'unicité dans le TVI sur $[a,b]$ ?",
        answer:
          "1. $f$ doit être **continue** sur $[a,b]$.\n2. $f$ doit être **strictement monotone** sur $[a,b]$ (avec $k$ entre $f(a)$ et $f(b)$).",
        tip: "Sans la stricte monotonie, le TVI prouve seulement l'existence d'au moins une solution.",
      },
      {
        id: "card-math-lim-3",
        prompt: "Quelle est la limite usuelle de $\\frac{1 - \\cos(x)}{x^2}$ en $0$ ?",
        answer: "$\\lim_{x \\to 0} \\frac{1 - \\cos(x)}{x^2} = \\frac{1}{2}$.",
        tip: "On peut aussi la retrouver avec $1 - \\cos x = 2\\sin^2(x/2)$.",
      },
    ],
    exercises: [
      {
        id: "ex-math-lim-1",
        title: "Limite trigonométrique directe",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt: "Quelle est la valeur de $\\lim_{x \\to 0} \\frac{\\sin(3x)}{x}$ ?",
        options: ["$0$", "$1$", "$3$", "$\\frac{1}{3}$"],
        correctOptionIndex: 2,
        hints: [
          "Réécris $\\frac{\\sin(3x)}{x}$ en faisant apparaître $3x$ au dénominateur.",
          "Pose $u = 3x$. Quand $x \\to 0$, $u \\to 0$ et $\\frac{\\sin(u)}{u} \\to 1$.",
        ],
        solution:
          "On écrit $\\frac{\\sin(3x)}{x} = 3 \\cdot \\frac{\\sin(3x)}{3x}$. Comme $\\lim_{x \\to 0} \\frac{\\sin(3x)}{3x} = 1$, la limite vaut **$3$**.",
      },
      {
        id: "ex-math-lim-2",
        title: "Prolongement par continuité",
        kind: "numeric",
        difficulty: "Essentiel",
        prompt:
          "Soit $f(x) = \\frac{x^2 - 9}{x - 3}$ pour $x \\neq 3$. Quelle valeur faut-il donner à $f(3)$ pour que $f$ soit continue en $3$ ?",
        acceptedAnswers: ["6"],
        hints: [
          "Le numérateur $x^2 - 9$ est une identité remarquable de la forme $a^2 - b^2$.",
          "Factorise $x^2 - 9 = (x - 3)(x + 3)$ puis simplifie pour $x \\neq 3$.",
        ],
        solution:
          "Pour $x \\neq 3$, $f(x) = \\frac{(x - 3)(x + 3)}{x - 3} = x + 3$. Donc $\\lim_{x \\to 3} f(x) = 3 + 3 = 6$. Il faut poser **$f(3) = 6$**.",
      },
      {
        id: "ex-math-lim-3",
        title: "Existence et unicité par TVI",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Montrer que l'équation $x^3 + x - 1 = 0$ admet une unique solution $\\alpha$ dans l'intervalle $]0, 1[$.",
        hints: [
          "Pose $f(x) = x^3 + x - 1$ et justifie d'abord la continuité de $f$ sur $[0, 1]$.",
          "Calcule $f'(x)$ pour étudier la monotonie, puis vérifie le signe de $f(0) \\cdot f(1)$.",
        ],
        solution:
          "1. $f(x) = x^3 + x - 1$ est une fonction polynôme, donc continue et dérivable sur $[0, 1]$.\n2. $f'(x) = 3x^2 + 1 > 0$ sur $[0, 1]$, donc $f$ est strictement croissante sur $[0, 1]$.\n3. $f(0) = -1 < 0$ et $f(1) = 1 > 0$, donc $f(0)\\cdot f(1) < 0$.\n4. D'après le TVI, l'équation $f(x) = 0$ admet une unique solution $\\alpha \\in ]0, 1[$.",
      },
    ],
  },
  {
    id: "math-derivation",
    subject: "Mathématiques",
    title: "Dérivation et étude de fonctions",
    tracks: ["PC", "SM"],
    estimatedMinutes: 25,
    overview:
      "Maîtriser le calcul de dérivées composées, l'interprétation des extrema, les branches infinies et la convexité.",
    pitfall:
      "Confondre le signe de $f'$ (variations de $f$) avec le signe de $f''$ (convexité et points d'inflexion).",
    lessonSections: [
      {
        title: "Dérivées des fonctions composées",
        summary:
          "Si u est dérivable et strictement positive pour ln(u) et √u, applique systématiquement le facteur multiplicatif u'.",
        formula:
          "$$(\\ln u)' = \\frac{u'}{u}, \\qquad (e^u)' = u'e^u, \\qquad (\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}}$$",
      },
      {
        title: "Convexité et point d'inflexion",
        summary:
          "Une fonction deux fois dérivable est convexe lorsque f'' ≥ 0 et concave lorsque f'' ≤ 0. Un point d'inflexion apparaît quand f'' s'annule en changeant de signe.",
        formula: "$$f''(x_0) = 0 \\text{ et } f'' \\text{ change de signe en } x_0$$",
      },
    ],
    cards: [
      {
        id: "card-math-der-1",
        prompt: "Quelle est la dérivée de $(f^{-1})(y_0)$ pour une bijection $f$ ?",
        answer:
          "Si $f(x_0) = y_0$ et $f'(x_0) \\neq 0$, alors $(f^{-1})'(y_0) = \\frac{1}{f'(x_0)}$.",
        tip: "Pense à l'inverse du nombre dérivé au point antécédent $x_0$.",
      },
      {
        id: "card-math-der-2",
        prompt:
          "Que conclure si $\\lim_{x \\to +\\infty} \\frac{f(x)}{x} = 0$ avec $\\lim_{x \\to +\\infty} f(x) = +\\infty$ ?",
        answer:
          "La courbe $(C_f)$ admet une **branche parabolique de direction l'axe des abscisses $(Ox)$** au voisinage de $+\\infty$.",
      },
    ],
    exercises: [
      {
        id: "ex-math-der-1",
        title: "Dérivée d'une fonction composée avec ln",
        kind: "numeric",
        difficulty: "Essentiel",
        prompt: "Soit $f(x) = \\ln(x^2 + 1)$ définie sur $\\mathbb{R}$. Calcule $f'(1)$.",
        acceptedAnswers: ["1"],
        hints: [
          "Utilise la formule $(\\ln u)' = \\frac{u'}{u}$ avec $u(x) = x^2 + 1$.",
          "Tu obtiens $f'(x) = \\frac{2x}{x^2 + 1}$. Remplace ensuite $x$ par $1$.",
        ],
        solution:
          "Pour tout $x \\in \\mathbb{R}$, $x^2 + 1 > 0$ et $f'(x) = \\frac{2x}{x^2 + 1}$. Ainsi $f'(1) = \\frac{2 \\times 1}{1^2 + 1} = \\mathbf{1}$.",
      },
      {
        id: "ex-math-der-2",
        title: "Interprétation de la dérivée seconde",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt: "À quelle condition la courbe $(C_f)$ change-t-elle de concavité en $x_0$ ?",
        options: [
          "$f'(x_0) = 0$",
          "$f''(x_0) = 0$ sans changer de signe",
          "$f''$ s'annule et change de signe en $x_0$",
          "$f(x_0) = 0$",
        ],
        correctOptionIndex: 2,
        hints: [
          "La convexité est liée à la dérivée seconde $f''$.",
          "Il ne suffit pas que $f''(x_0) = 0$ : le signe doit changer de part et d'autre de $x_0$.",
        ],
        solution:
          "Un point d'inflexion existe en $x_0$ lorsque **$f''$ s'annule et change de signe en $x_0$** (la tangente traverse alors la courbe).",
      },
      {
        id: "ex-math-der-3",
        title: "Point d'inflexion avec exponentielle",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Soit $f(x) = (x - 1)e^x$. Calculer $f'(x)$ et $f''(x)$, puis déterminer les coordonnées du point d'inflexion de $(C_f)$.",
        hints: [
          "Utilise $(uv)' = u'v + uv'$ pour calculer $f'(x)$, puis recommence pour $f''(x)$.",
          "Factorise par $e^x$ à chaque étape : comme $e^x > 0$, le signe dépend uniquement du facteur polynomial.",
        ],
        solution:
          "1. $f'(x) = 1\\cdot e^x + (x - 1)e^x = x e^x$.\n2. $f''(x) = 1\\cdot e^x + x e^x = (x + 1)e^x$.\n3. Comme $e^x > 0$, $f''(x)$ s'annule et change de signe en $x = -1$.\n4. $f(-1) = -2e^{-1}$, donc le point d'inflexion est $I\\left(-1,\\; -\\frac{2}{e}\\right)$.",
      },
    ],
  },
  {
    id: "math-suites",
    subject: "Mathématiques",
    title: "Suites numériques",
    tracks: ["PC", "SM"],
    estimatedMinutes: 25,
    overview:
      "Raisonner par récurrence, utiliser une suite auxiliaire géométrique et déterminer la limite d'une suite récurrente $u_{n+1} = f(u_n)$.",
    pitfall:
      "Conclure que $l = f(l)$ sans avoir d'abord démontré que $(u_n)$ converge et que $f$ est continue en $l$.",
    lessonSections: [
      {
        title: "Convergence monotone",
        summary:
          "Toute suite croissante et majorée converge. Toute suite décroissante et minorée converge.",
        formula: "$$(u_n) \\text{ croissante et } u_n \\le M \\implies (u_n) \\text{ converge}$$",
      },
      {
        title: "Suites récurrentes u(n+1) = f(u_n)",
        summary:
          "Si f est continue sur un intervalle I stable par f, que u_0 ∈ I et que (u_n) converge vers l ∈ I, alors l vérifie f(l) = l.",
        formula: "$$u_{n+1} = f(u_n) \\quad \\text{et} \\quad u_n \\to l \\implies f(l) = l$$",
      },
    ],
    cards: [
      {
        id: "card-math-suite-1",
        prompt: "Quand une suite géométrique $(q^n)$ converge-t-elle vers $0$ ?",
        answer: "Uniquement lorsque $-1 < q < 1$ (c'est-à-dire $|q| < 1$).",
        tip: "Si $q = 1$, elle est constante égale à $1$; si $q > 1$, elle tend vers $+\\infty$; si $q \\le -1$, elle diverge.",
      },
      {
        id: "card-math-suite-2",
        prompt: "Quelles sont les trois étapes obligatoires d'un raisonnement par récurrence ?",
        answer:
          "1. **Initialisation** : vérifier $P(n_0)$.\n2. **Hérédité** : supposer $P(n)$ vraie et montrer $P(n+1)$.\n3. **Conclusion** : $P(n)$ est vraie pour tout $n \\ge n_0$.",
      },
    ],
    exercises: [
      {
        id: "ex-math-suite-1",
        title: "Convergence d'une suite géométrique",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt:
          "Pour quelle valeur de la raison $q$ la suite $v_n = 5 \\cdot q^n$ tend-elle vers $0$ ?",
        options: ["$q = 1$", "$q = -1{,}2$", "$q = \\frac{3}{4}$", "$q = 1{,}05$"],
        correctOptionIndex: 2,
        hints: [
          "Une suite géométrique de raison $q$ tend vers $0$ si $|q| < 1$.",
          "Compare la valeur absolue de chaque choix avec $1$.",
        ],
        solution:
          "Seule la raison **$q = \\frac{3}{4}$** vérifie $|q| < 1$, donc $\\lim_{n \\to +\\infty} \\left(\\frac{3}{4}\\right)^n = 0$.",
      },
      {
        id: "ex-math-suite-2",
        title: "Point fixe d'une suite arithmético-géométrique",
        kind: "numeric",
        difficulty: "Bac",
        prompt:
          "On considère la suite définie par $u_0 = 2$ et $u_{n+1} = \\frac{1}{2}u_n + 3$. Sachant que $(u_n)$ converge vers un réel $l$, quelle est la valeur de $l$ ?",
        acceptedAnswers: ["6"],
        hints: [
          "La fonction $f(x) = \\frac{1}{2}x + 3$ est continue, donc la limite $l$ vérifie $l = f(l)$.",
          "Résous l'équation $l = \\frac{1}{2}l + 3$.",
        ],
        solution:
          "En passant à la limite, $l = \\frac{1}{2}l + 3 \\implies \\frac{1}{2}l = 3 \\implies \\mathbf{l = 6}$.",
      },
      {
        id: "ex-math-suite-3",
        title: "Majoration par récurrence",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Soit $u_0 = 1$ et $u_{n+1} = \\sqrt{2 + u_n}$. Montrer par récurrence que pour tout $n \\in \\mathbb{N}$, $0 \\le u_n < 2$.",
        hints: [
          "Initialisation : vérifie que $0 \\le u_0 < 2$ pour $u_0 = 1$.",
          "Hérédité : pars de $0 \\le u_n < 2$, ajoute $2$ à chaque membre, puis applique la fonction racine carrée (strictement croissante sur $\\mathbb{R}_+$).",
        ],
        solution:
          "• **Initialisation** : $u_0 = 1$, on a bien $0 \\le 1 < 2$.\n• **Hérédité** : Supposons $0 \\le u_n < 2$. Alors $2 \\le 2 + u_n < 4$. Comme $\\sqrt{\\cdot}$ est croissante sur $[0, +\\infty[$, on a $0 < \\sqrt{2} \\le \\sqrt{2 + u_n} < \\sqrt{4} = 2$, donc $0 \\le u_{n+1} < 2$.\n• **Conclusion** : Pour tout $n \\in \\mathbb{N}$, $0 \\le u_n < 2$.",
      },
    ],
  },
  {
    id: "math-complexes",
    subject: "Mathématiques",
    title: "Nombres complexes et géométrie",
    tracks: ["PC", "SM"],
    estimatedMinutes: 25,
    overview:
      "Passer de la forme algébrique à la forme exponentielle, interpréter module et argument en géométrie plane.",
    pitfall:
      "Oublier de factoriser par le module $|z|$ avant d'identifier $\\cos \\theta$ et $\\sin \\theta$.",
    lessonSections: [
      {
        title: "Module, argument et forme exponentielle",
        summary:
          "Tout complexe non nul s'écrit z = r e^(iθ) avec r = |z| = √(a² + b²), cos θ = a/r et sin θ = b/r.",
        formula: "$$z = a + ib = r(\\cos\\theta + i\\sin\\theta) = r e^{i\\theta}$$",
      },
      {
        title: "Applications géométriques",
        summary:
          "La distance AB vaut |z_B - z_A| et l'angle orienté (AB, AC) modulo 2π est arg((z_C - z_A)/(z_B - z_A)).",
        formula:
          "$$AB = |z_B - z_A|, \\qquad \\left(\\overrightarrow{AB}, \\overrightarrow{AC}\\right) \\equiv \\arg\\left(\\frac{z_C - z_A}{z_B - z_A}\\right)\\;[2\\pi]$$",
      },
    ],
    cards: [
      {
        id: "card-math-cplx-1",
        prompt:
          "Comment caractériser un triangle $ABC$ rectangle isocèle direct en $A$ avec les affixes ?",
        answer: "$\\frac{z_C - z_A}{z_B - z_A} = i$ (module $1$ et argument $\\frac{\\pi}{2}$).",
      },
      {
        id: "card-math-cplx-2",
        prompt: "Quelle est la formule de Moivre pour $(\\cos\\theta + i\\sin\\theta)^n$ ?",
        answer:
          "$(\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$ pour tout $n \\in \\mathbb{Z}$.",
      },
    ],
    exercises: [
      {
        id: "ex-math-cplx-1",
        title: "Module d'un nombre complexe",
        kind: "numeric",
        difficulty: "Essentiel",
        prompt: "Calculer le module $|z|$ du nombre complexe $z = 3 - 4i$.",
        acceptedAnswers: ["5"],
        hints: [
          "Pour $z = a + ib$, $|z| = \\sqrt{a^2 + b^2}$.",
          "Attention : $b = -4$, donc $b^2 = (-4)^2 = 16$.",
        ],
        solution: "$|z| = \\sqrt{3^2 + (-4)^2} = \\sqrt{9 + 16} = \\sqrt{25} = \\mathbf{5}$.",
      },
      {
        id: "ex-math-cplx-2",
        title: "Argument d'un produit",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt:
          "Si $\\arg(z_1) \\equiv \\frac{\\pi}{3}\\;[2\\pi]$ et $\\arg(z_2) \\equiv \\frac{\\pi}{6}\\;[2\\pi]$, quel est un argument de $z_1 \\cdot z_2$ ?",
        options: [
          "$\\frac{\\pi}{18}$",
          "$\\frac{\\pi}{2}$",
          "$\\frac{\\pi}{6}$",
          "$\\frac{2\\pi}{3}$",
        ],
        correctOptionIndex: 1,
        hints: [
          "L'argument d'un produit est la somme des arguments (modulo $2\\pi$).",
          "Calcule $\\frac{\\pi}{3} + \\frac{\\pi}{6}$ avec un dénominateur commun.",
        ],
        solution:
          "$\\arg(z_1 z_2) \\equiv \\frac{\\pi}{3} + \\frac{\\pi}{6} = \\frac{3\\pi}{6} = \\mathbf{\\frac{\\pi}{2}}\\;[2\\pi]$.",
      },
      {
        id: "ex-math-cplx-3",
        title: "Puissance via la forme exponentielle",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Écrire $z = 1 + i\\sqrt{3}$ sous forme exponentielle puis en déduire la valeur algébrique de $z^6$.",
        hints: [
          "Calcule d'abord $|z| = \\sqrt{1 + 3} = 2$, puis factorise $z$ par $2$.",
          "Reconnais $\\cos(\\pi/3) = 1/2$ et $\\sin(\\pi/3) = \\sqrt{3}/2$, puis élève $2e^{i\\pi/3}$ à la puissance $6$.",
        ],
        solution:
          "1. $|z| = \\sqrt{1^2 + (\\sqrt{3})^2} = 2$.\n2. $z = 2\\left(\\frac{1}{2} + i\\frac{\\sqrt{3}}{2}\\right) = 2e^{i\\frac{\\pi}{3}}$.\n3. $z^6 = 2^6 e^{i 6\\frac{\\pi}{3}} = 64 e^{i 2\\pi} = \\mathbf{64}$.",
      },
    ],
  },
  {
    id: "math-integrale",
    subject: "Mathématiques",
    title: "Calcul intégral et probabilités",
    tracks: ["PC", "SM"],
    estimatedMinutes: 25,
    overview:
      "Calculer des intégrales à l'aide de primitives usuelles ou par intégration par parties, et modéliser une loi binomiale.",
    pitfall:
      "Inverser les signes dans l'intégration par parties $\\int u'v = [uv] - \\int uv'$ ou oublier le facteur $u'$ dans les primitives.",
    lessonSections: [
      {
        title: "Intégration par parties",
        summary:
          "Utile pour les produits polynôme × exponentielle ou polynôme × logarithme (en dérivant ln et en primitivant le polynôme).",
        formula:
          "$$\\int_a^b u'(t)v(t)\\,dt = \\big[u(t)v(t)\\big]_a^b - \\int_a^b u(t)v'(t)\\,dt$$",
      },
      {
        title: "Loi binomiale B(n, p)",
        summary:
          "Si X compte le nombre de succès dans n épreuves de Bernoulli indépendantes de probabilité p, son espérance vaut np et sa variance np(1 − p).",
        formula: "$$P(X = k) = \\binom{n}{k} p^k (1 - p)^{n-k}, \\qquad E(X) = np$$",
      },
    ],
    cards: [
      {
        id: "card-math-int-1",
        prompt:
          "Dans une intégration par parties avec $\\ln(x)$, faut-il dériver ou primitiver $\\ln(x)$ ?",
        answer: "On pose $v(x) = \\ln(x)$ pour le **dériver** ($v'(x) = \\frac{1}{x}$).",
      },
      {
        id: "card-math-int-2",
        prompt: "Quelle est la formule de Bayes / probabilité conditionnelle $P_A(B)$ ?",
        answer: "$P_A(B) = \\frac{P(A \\cap B)}{P(A)}$ pour $P(A) > 0$.",
      },
    ],
    exercises: [
      {
        id: "ex-math-int-1",
        title: "Intégrale d'un polynôme",
        kind: "numeric",
        difficulty: "Essentiel",
        prompt: "Calculer la valeur exacte de $I = \\int_0^1 (2x + 1)\\,dx$.",
        acceptedAnswers: ["2"],
        hints: ["Une primitive de $2x + 1$ est $F(x) = x^2 + x$.", "Calcule $F(1) - F(0)$."],
        solution: "$I = \\big[x^2 + x\\big]_0^1 = (1^2 + 1) - (0 + 0) = \\mathbf{2}$.",
      },
      {
        id: "ex-math-int-2",
        title: "Primitive composée",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt: "Quelle est une primitive de $f(x) = 2x e^{x^2}$ sur $\\mathbb{R}$ ?",
        options: ["$e^{x^2}$", "$x^2 e^{x^2}$", "$2e^{x^2}$", "$\\frac{1}{2}e^{x^2}$"],
        correctOptionIndex: 0,
        hints: [
          "Reconnais la forme $u'(x) e^{u(x)}$ avec $u(x) = x^2$.",
          "Dérive chaque proposition pour vérifier.",
        ],
        solution:
          "En posant $u(x) = x^2$, on a $u'(x) = 2x$. Donc $f(x) = u'(x)e^{u(x)}$, dont une primitive est **$e^{x^2}$**.",
      },
      {
        id: "ex-math-int-3",
        title: "Intégration par parties",
        kind: "guided",
        difficulty: "Bac",
        prompt: "Calculer $J = \\int_1^e x \\ln(x)\\,dx$ à l'aide d'une intégration par parties.",
        hints: [
          "Pose $v(x) = \\ln(x)$ ($v'(x) = 1/x$) et $u'(x) = x$ ($u(x) = \\frac{x^2}{2}$).",
          "Simplifie $\\int_1^e \\frac{x^2}{2} \\cdot \\frac{1}{x}\\,dx = \\int_1^e \\frac{x}{2}\\,dx$.",
        ],
        solution:
          "Avec $v(x) = \\ln x$ et $u'(x) = x$ ($u(x) = \\frac{x^2}{2}$), on obtient :\n$J = \\left[\\frac{x^2}{2}\\ln x\\right]_1^e - \\int_1^e \\frac{x}{2}\\,dx = \\frac{e^2}{2} - \\left[\\frac{x^2}{4}\\right]_1^e = \\frac{e^2}{2} - \\frac{e^2 - 1}{4} = \\mathbf{\\frac{e^2 + 1}{4}}$.",
      },
    ],
  },
  {
    id: "pc-ondes",
    subject: "Physique-Chimie",
    title: "Ondes mécaniques et lumineuses",
    tracks: ["PC", "SM"],
    estimatedMinutes: 20,
    overview:
      "Relier célérité, retard temporel, fréquence, longueur d'onde et phénomène de diffraction de la lumière.",
    pitfall:
      "Oublier de convertir la largeur de la fente $a$ ou la longueur d'onde $\\lambda$ en mètres avant d'utiliser $\\theta = \\lambda / a$.",
    lessonSections: [
      {
        title: "Célérité et retard temporel",
        summary:
          "Une onde progressive parcourt la distance d pendant la durée Δt à la célérité v. Un point M2 situé après M1 reproduit le mouvement de M1 avec un retard τ.",
        formula: "$$v = \\frac{d}{\\tau}, \\qquad \\lambda = v \\cdot T = \\frac{v}{N}$$",
      },
      {
        title: "Diffraction d'une onde lumineuse",
        summary:
          "Le demi-écart angulaire θ entre le centre de la tache centrale et le premier minimum vaut λ/a (pour les petits angles, tan θ ≈ θ = L/(2D)).",
        formula: "$$\\theta = \\frac{\\lambda}{a} \\approx \\frac{L}{2D}$$",
      },
    ],
    cards: [
      {
        id: "card-pc-ondes-1",
        prompt:
          "Que vaut la demi-largeur angulaire $\\theta$ de la tache centrale de diffraction ?",
        answer:
          "$\\theta = \\frac{\\lambda}{a}$ (avec $\\theta$ en radians, $\\lambda$ et $a$ en mètres).",
      },
      {
        id: "card-pc-ondes-2",
        prompt:
          "Comment varie la fréquence $N$ d'une onde lumineuse lorsqu'elle change de milieu ?",
        answer:
          "La **fréquence $N$ reste constante** (elle dépend uniquement de la source). C'est la célérité $v$ et la longueur d'onde $\\lambda = v/N$ qui changent.",
      },
    ],
    exercises: [
      {
        id: "ex-pc-ondes-1",
        title: "Retard temporel d'une onde sonore",
        kind: "numeric",
        difficulty: "Essentiel",
        unit: "ms",
        prompt:
          "Un son se propage dans l'air à $v = 340\\,\\text{m}\\cdot\\text{s}^{-1}$ entre deux microphones distants de $d = 1{,}7\\,\\text{m}$. Calculer le retard temporel $\\tau$ en millisecondes ($\\text{ms}$).",
        acceptedAnswers: ["5"],
        hints: [
          "Utilise $\\tau = \\frac{d}{v}$ pour obtenir $\\tau$ en secondes.",
          "Multiplie le résultat en secondes par $1000$ pour convertir en $\\text{ms}$.",
        ],
        solution: "$\\tau = \\frac{1{,}7}{340} = 0{,}005\\,\\text{s} = \\mathbf{5\\,\\text{ms}}$.",
      },
      {
        id: "ex-pc-ondes-2",
        title: "Relation de diffraction",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt:
          "Lors de la diffraction d'un laser par une fente fine de largeur $a$, comment évolue la largeur $L$ de la tache centrale si l'on diminue $a$ ?",
        options: ["$L$ diminue", "$L$ augmente", "$L$ reste constante", "$L$ s'annule"],
        correctOptionIndex: 1,
        hints: [
          "Exprime $L$ à partir de $\\frac{L}{2D} = \\frac{\\lambda}{a}$.",
          "On a $L = \\frac{2\\lambda D}{a}$ : $L$ est inversement proportionnelle à $a$.",
        ],
        solution:
          "Comme $L = \\frac{2\\lambda D}{a}$, lorsque $a$ diminue, **$L$ augmente** (la diffraction est d'autant plus marquée que l'ouverture est étroite).",
      },
      {
        id: "ex-pc-ondes-3",
        title: "Détermination graphique de λ",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Expliquer la méthode permettant de déterminer la longueur d'onde $\\lambda$ d'un laser en mesurant la largeur $L$ de la tache centrale sur un écran situé à la distance $D$ d'une fente de largeur $a$.",
        hints: [
          "Relie d'abord $\\tan\\theta \\approx \\theta$ à $L$ et $D$ (attention au facteur $2$ sur $L/2$).",
          "Égalise $\\frac{L}{2D} = \\frac{\\lambda}{a}$ puis isole $\\lambda$.",
        ],
        solution:
          "1. Dans le triangle formé par la fente et l'écran, $\\tan\\theta = \\frac{L/2}{D} = \\frac{L}{2D}$.\n2. Dans l'approximation des petits angles, $\\tan\\theta \\approx \\theta$.\n3. D'après la loi de diffraction $\\theta = \\frac{\\lambda}{a}$, on obtient $\\frac{\\lambda}{a} = \\frac{L}{2D}$, d'où $\\lambda = \\frac{a \\cdot L}{2D}$.",
      },
    ],
  },
  {
    id: "pc-nucleaire",
    subject: "Physique-Chimie",
    title: "Transformations nucléaires",
    tracks: ["PC", "SM"],
    estimatedMinutes: 20,
    overview:
      "Appliquer la loi de décroissance radioactive, calculer la demi-vie, l'activité et le défaut de masse.",
    pitfall:
      "Mélanger l'unité de $\\lambda$ et celle de $t$ dans $e^{-\\lambda t}$, ou confondre énergie libérée et variation de masse.",
    lessonSections: [
      {
        title: "Loi de décroissance radioactive",
        summary:
          "Le nombre de noyaux restants N(t) et l'activité a(t) = λ N(t) décroissent exponentiellement au cours du temps.",
        formula:
          "$$N(t) = N_0 e^{-\\lambda t}, \\qquad t_{1/2} = \\frac{\\ln 2}{\\lambda}, \\qquad a(t) = \\frac{a_0}{2^{t / t_{1/2}}}$$",
      },
      {
        title: "Équivalence masse-énergie",
        summary:
          "L'énergie de liaison d'un noyau correspond à l'énergie à fournir pour dissocier le noyau au repos en ses nucléons isolés.",
        formula: "$$E_l = \\Delta m \\cdot c^2 = \\big(Z m_p + (A - Z)m_n - m(X)\\big)c^2$$",
      },
    ],
    cards: [
      {
        id: "card-pc-nuc-1",
        prompt:
          "Quelle relation lie la demi-vie $t_{1/2}$ et la constante radioactive $\\lambda$ ?",
        answer: "$t_{1/2} = \\frac{\\ln 2}{\\lambda}$ (ou $\\lambda = \\frac{\\ln 2}{t_{1/2}}$).",
      },
      {
        id: "card-pc-nuc-2",
        prompt: "Quelle particule est émise lors d'une radioactivité $\\beta^-$ ?",
        answer: "Un électron $^0_{-1}e$ (un neutron se transforme en proton).",
      },
    ],
    exercises: [
      {
        id: "ex-pc-nuc-1",
        title: "Activité après trois demi-vies",
        kind: "numeric",
        difficulty: "Essentiel",
        unit: "Bq",
        prompt:
          "Un échantillon radioactif a une demi-vie $t_{1/2} = 8\\,\\text{jours}$ et une activité initiale $a_0 = 160\\,\\text{Bq}$. Calculer son activité (en $\\text{Bq}$) après $24\\,\\text{jours}$.",
        acceptedAnswers: ["20"],
        hints: [
          "Calcule combien de demi-vies s'écoulent en $24\\,\\text{jours}$ ($n = t / t_{1/2}$).",
          "Chaque demi-vie divise l'activité par $2$ : $a(t) = \\frac{a_0}{2^n}$.",
        ],
        solution:
          "$t = 24\\,\\text{jours} = 3 \\cdot t_{1/2}$. Ainsi $a(24\\,\\text{j}) = \\frac{160}{2^3} = \\frac{160}{8} = \\mathbf{20\\,\\text{Bq}}$.",
      },
      {
        id: "ex-pc-nuc-2",
        title: "Lois de Soddy et constante radioactive",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt: "Quelle est l'expression exacte de la demi-vie $t_{1/2}$ ?",
        options: [
          "$\\lambda \\ln 2$",
          "$\\frac{\\ln 2}{\\lambda}$",
          "$\\frac{1}{\\lambda}$",
          "$\\frac{e^2}{\\lambda}$",
        ],
        correctOptionIndex: 1,
        hints: [
          "Par définition, à $t = t_{1/2}$, $N(t_{1/2}) = \\frac{N_0}{2}$.",
          "Résous $e^{-\\lambda t_{1/2}} = \\frac{1}{2}$ en passant au logarithme népérien.",
        ],
        solution:
          "$e^{-\\lambda t_{1/2}} = \\frac{1}{2} \\implies -\\lambda t_{1/2} = -\\ln 2 \\implies \\mathbf{t_{1/2} = \\frac{\\ln 2}{\\lambda}}$.",
      },
      {
        id: "ex-pc-nuc-3",
        title: "Équation de désintégration du carbone 14",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Écrire l'équation de désintégration $\\beta^-$ du carbone $^{14}_{6}\\text{C}$ en azote $^{14}_{7}\\text{N}$ en précisant les lois de conservation utilisées.",
        hints: [
          "La radioactivité $\\beta^-$ émet un électron $^{0}_{-1}e$.",
          "Vérifie la conservation du nombre de masse $A$ et du nombre de charge $Z$ (lois de Soddy).",
        ],
        solution:
          "D'après les lois de conservation de Soddy (conservation de $A$ et de $Z$) :\n$$^{14}_{6}\\text{C} \\longrightarrow \\,^{14}_{7}\\text{N} + \\,^{0}_{-1}e$$\nOn vérifie $14 = 14 + 0$ et $6 = 7 + (-1)$.",
      },
    ],
  },
  {
    id: "pc-electricite",
    subject: "Physique-Chimie",
    title: "Dipôles RC, RL et RLC",
    tracks: ["PC", "SM"],
    estimatedMinutes: 25,
    overview:
      "Établir les équations différentielles des circuits RC/RL/RLC, calculer la constante de temps $\\tau$ et l'énergie emmagasinée.",
    pitfall:
      "Oublier la convention récepteur pour orienter $u_R$ et $u_C$ dans la loi d'additivité des tensions.",
    lessonSections: [
      {
        title: "Charge d'un dipôle RC",
        summary:
          "En convention récepteur, i = C · du_C/dt et la loi d'additivité des tensions donne u_C + R C · du_C/dt = E.",
        formula:
          "$$u_C(t) + \\tau \\frac{du_C}{dt} = E, \\qquad \\tau = R \\cdot C, \\qquad u_C(t) = E(1 - e^{-t/\\tau})$$",
      },
      {
        title: "Énergie emmagasinée",
        summary:
          "Un condensateur stocke de l'énergie électrique proportionnelle au carré de sa tension; une bobine stocke de l'énergie magnétique.",
        formula: "$$E_e = \\frac{1}{2} C u_C^2, \\qquad E_m = \\frac{1}{2} L i^2$$",
      },
    ],
    cards: [
      {
        id: "card-pc-elec-1",
        prompt:
          "Quelle est la valeur de $u_C(\\tau)$ lors de la charge d'un condensateur initialement déchargé ?",
        answer: "$u_C(\\tau) = E(1 - e^{-1}) \\approx 0{,}63\\,E$ ($63\\%$ de $E$).",
      },
      {
        id: "card-pc-elec-2",
        prompt:
          "Quelle est l'expression de la constante de temps $\\tau$ d'un dipôle $RL$ avec résistance interne $r$ ?",
        answer: "$\\tau = \\frac{L}{R + r}$ (en secondes).",
      },
    ],
    exercises: [
      {
        id: "ex-pc-elec-1",
        title: "Calcul de la constante de temps RC",
        kind: "numeric",
        difficulty: "Essentiel",
        unit: "ms",
        prompt:
          "On charge un condensateur de capacité $C = 10\\,\\mu\\text{F}$ à travers un conducteur ohmique de résistance $R = 2\\,\\text{k}\\Omega$. Calculer la constante de temps $\\tau$ en millisecondes ($\\text{ms}$).",
        acceptedAnswers: ["20"],
        hints: [
          "Convertis en unités SI : $R = 2\\times 10^3\\,\\Omega$ et $C = 10\\times 10^{-6}\\,\\text{F}$.",
          "Calcule $\\tau = R \\cdot C$ en secondes puis multiplie par $1000$.",
        ],
        solution:
          "$\\tau = (2 \\times 10^3) \\times (10 \\times 10^{-6}) = 2 \\times 10^{-2}\\,\\text{s} = \\mathbf{20\\,\\text{ms}}$.",
      },
      {
        id: "ex-pc-elec-2",
        title: "Constante de temps d'un circuit RC",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt: "Quelle grandeur est homogène à un temps dans un circuit RC ?",
        options: ["$\\frac{R}{C}$", "$R \\cdot C$", "$\\frac{1}{R C}$", "$R^2 C$"],
        correctOptionIndex: 1,
        hints: [
          "Rappelle-toi que dans l'exponentielle $e^{-t/\\tau}$, $\\tau$ est en secondes.",
          "$[R] = \\text{V}\\cdot\\text{A}^{-1}$ et $[C] = \\text{A}\\cdot\\text{s}\\cdot\\text{V}^{-1}$.",
        ],
        solution: "Le produit **$R \\cdot C$** est homogène à une durée (en secondes).",
      },
      {
        id: "ex-pc-elec-3",
        title: "Équation différentielle de charge RC",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Un générateur idéal de tension $E$ alimente en série un conducteur ohmique $R$ et un condensateur $C$. Établir l'équation différentielle vérifiée par $u_C(t)$.",
        hints: [
          "Écris la loi d'additivité des tensions en convention récepteur : $u_R + u_C = E$.",
          "Remplace $u_R = R i$ puis $i = \\frac{dq}{dt} = C \\frac{du_C}{dt}$.",
        ],
        solution:
          "1. Loi d'additivité des tensions : $u_R(t) + u_C(t) = E$.\n2. Loi d'Ohm : $u_R(t) = R\\,i(t)$.\n3. Relation intensité-tension : $i(t) = C\\frac{du_C}{dt}$.\n4. On obtient l'équation différentielle : $$u_C(t) + RC\\frac{du_C}{dt} = E$$",
      },
    ],
  },
  {
    id: "pc-mecanique",
    subject: "Physique-Chimie",
    title: "Lois de Newton et mécanique",
    tracks: ["PC", "SM"],
    estimatedMinutes: 25,
    overview:
      "Appliquer la deuxième loi de Newton sur un plan incliné, en chute libre ou dans le mouvement parabolique.",
    pitfall:
      "Oublier de projeter le poids $\\vec{P}$ sur l'axe tangentiel (avec $\\sin\\alpha$) et sur l'axe normal (avec $\\cos\\alpha$).",
    lessonSections: [
      {
        title: "Méthode générale en mécanique",
        summary:
          "Toujours préciser le système étudié, le référentiel supposé galiléen, le bilan des forces et les axes de projection.",
        formula: "$$\\sum \\vec{F}_{\\text{ext}} = m\\,\\vec{a}_G$$",
      },
      {
        title: "Chute parabolique sans frottement",
        summary:
          "Avec a_x = 0 et a_y = −g, on intègre pour obtenir x(t) et y(t), puis on élimine le temps t pour trouver l'équation de la trajectoire.",
        formula: "$$y(x) = -\\frac{g}{2 v_0^2 \\cos^2\\alpha} x^2 + (\\tan\\alpha)\\,x$$",
      },
    ],
    cards: [
      {
        id: "card-pc-meca-1",
        prompt:
          "Quelle est la composante du poids $\\vec{P}$ le long d'un plan incliné d'angle $\\alpha$ ?",
        answer: "$P_x = \\pm m g \\sin\\alpha$ (selon le sens de l'axe parallèle au plan).",
        tip: "Quand $\\alpha = 0$ (plan horizontal), $\\sin 0 = 0$ : la composante parallèle est bien nulle !",
      },
      {
        id: "card-pc-meca-2",
        prompt: "Quelle condition vérifie la vitesse au sommet de la trajectoire d'un projectile ?",
        answer: "La composante verticale de la vitesse s'annule : $v_y(t_S) = 0$.",
      },
    ],
    exercises: [
      {
        id: "ex-pc-meca-1",
        title: "Glissement sur un plan incliné",
        kind: "numeric",
        difficulty: "Essentiel",
        unit: "m·s⁻²",
        prompt:
          "Un solide de masse $m = 2\\,\\text{kg}$ glisse sans frottement vers le bas le long d'un plan incliné d'angle $\\alpha = 30^\\circ$ ($g = 10\\,\\text{m}\\cdot\\text{s}^{-2}$). Calculer la norme de son accélération $a$.",
        acceptedAnswers: ["5"],
        hints: [
          "Projete $\\vec{P} + \\vec{R} = m\\vec{a}$ sur l'axe orienté vers le bas du plan incliné : $R_x = 0$ sans frottement.",
          "Tu obtiens $m g \\sin\\alpha = m a$, donc $a = g\\sin 30^\\circ$ avec $\\sin 30^\\circ = 0{,}5$.",
        ],
        solution:
          "Sans frottement, la réaction $\\vec{R}$ est perpendiculaire au plan, donc $P_x = m g \\sin\\alpha = m a$, soit $a = 10 \\times 0{,}5 = \\mathbf{5\\,\\text{m}\\cdot\\text{s}^{-2}}$.",
      },
      {
        id: "ex-pc-meca-2",
        title: "Deuxième loi de Newton",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt:
          "Dans quel type de référentiel la deuxième loi de Newton $\\sum \\vec{F}_{\\text{ext}} = m\\vec{a}_G$ s'applique-t-elle ?",
        options: [
          "Tout référentiel accéléré",
          "Un référentiel galiléen",
          "Un référentiel lié au projectile",
          "Un référentiel en rotation uniforme",
        ],
        correctOptionIndex: 1,
        hints: [
          "Le principe fondamental de la dynamique suppose l'absence d'effets d'inertie.",
          "On le précise dès la première ligne d'un exercice de mécanique.",
        ],
        solution: "La deuxième loi de Newton n'est valable que dans **un référentiel galiléen**.",
      },
      {
        id: "ex-pc-meca-3",
        title: "Équation de la trajectoire en chute libre",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Un projectile est lancé depuis l'origine $O$ avec une vitesse $\\vec{v}_0$ faisant un angle $\\alpha$ avec l'horizontale ($Ox$ horizontal, $Oy$ vertical vers le haut). Établir $y(x)$.",
        hints: [
          "Écris $\\vec{a} = \\vec{g}$ donc $a_x = 0$ et $a_y = -g$, puis intègre avec $v_{0x} = v_0\\cos\\alpha$ et $v_{0y} = v_0\\sin\\alpha$.",
          "Isole $t = \\frac{x}{v_0\\cos\\alpha}$ de $x(t)$ et substitue dans $y(t) = -\\frac{1}{2}gt^2 + (v_0\\sin\\alpha)t$.",
        ],
        solution:
          "1. $\\vec{P} = m\\vec{a} \\implies a_x = 0,\\; a_y = -g$.\n2. Par intégration ($x_0 = 0, y_0 = 0$) : $x(t) = (v_0\\cos\\alpha)t$ et $y(t) = -\\frac{1}{2}gt^2 + (v_0\\sin\\alpha)t$.\n3. En éliminant $t = \\frac{x}{v_0\\cos\\alpha}$ : $$y(x) = -\\frac{g}{2v_0^2\\cos^2\\alpha}x^2 + (\\tan\\alpha)x$$",
      },
    ],
  },
  {
    id: "pc-chimie",
    subject: "Physique-Chimie",
    title: "Cinétique et équilibres acido-basiques",
    tracks: ["PC", "SM"],
    estimatedMinutes: 25,
    overview:
      "Déterminer la vitesse volumique et le temps de demi-réaction $t_{1/2}$, puis analyser les dosages acido-basiques.",
    pitfall:
      "Oublier de diviser $\\frac{dx}{dt}$ par le volume total $V$ de la solution dans le calcul de la vitesse volumique.",
    lessonSections: [
      {
        title: "Cinétique chimique",
        summary:
          "La vitesse volumique v(t) correspond au coefficient directeur de la tangente à la courbe x(t) divisé par le volume V.",
        formula: "$$v(t) = \\frac{1}{V} \\frac{dx}{dt}, \\qquad x(t_{1/2}) = \\frac{x_f}{2}$$",
      },
      {
        title: "pH et équivalence acido-basique",
        summary:
          "Pour une solution aqueuse diluée à 25°C, [H₃O⁺] = 10^(−pH). À l'équivalence, les réactifs titré et titrant sont mélangés dans les proportions stœchiométriques.",
        formula: "$$[\\text{H}_3\\text{O}^+] = 10^{-\\text{pH}}, \\qquad C_a V_a = C_b V_{bE}$$",
      },
    ],
    cards: [
      {
        id: "card-pc-chim-1",
        prompt:
          "Comment évolue généralement la vitesse volumique d'une réaction au cours du temps ?",
        answer:
          "Elle **diminue** au cours du temps car la concentration des réactifs diminue (facteur cinétique concentration).",
      },
      {
        id: "card-pc-chim-2",
        prompt: "Comment définir le temps de demi-réaction $t_{1/2}$ ?",
        answer:
          "C'est la durée au bout de laquelle l'avancement atteint la moitié de sa valeur finale : $x(t_{1/2}) = \\frac{x_f}{2}$.",
      },
    ],
    exercises: [
      {
        id: "ex-pc-chim-1",
        title: "Concentration à partir du pH",
        kind: "numeric",
        difficulty: "Essentiel",
        unit: "mmol·L⁻¹",
        prompt:
          "À $25^\\circ\\text{C}$, une solution aqueuse a un $\\text{pH} = 3{,}0$. Quelle est la concentration en ions oxonium $[\\text{H}_3\\text{O}^+]$ exprimée en $\\text{mmol}\\cdot\\text{L}^{-1}$ ?",
        acceptedAnswers: ["1"],
        hints: [
          "Calcule d'abord $[\\text{H}_3\\text{O}^+] = 10^{-\\text{pH}}$ en $\\text{mol}\\cdot\\text{L}^{-1}$.",
          "$10^{-3}\\,\\text{mol}\\cdot\\text{L}^{-1} = 1\\,\\text{mmol}\\cdot\\text{L}^{-1}$.",
        ],
        solution:
          "$[\\text{H}_3\\text{O}^+] = 10^{-3{,}0}\\,\\text{mol}\\cdot\\text{L}^{-1} = \\mathbf{1\\,\\text{mmol}\\cdot\\text{L}^{-1}}$.",
      },
      {
        id: "ex-pc-chim-2",
        title: "Relation à l'équivalence d'un titrage",
        kind: "mcq",
        difficulty: "Essentiel",
        prompt:
          "Lors du dosage d'un volume $V_a$ d'acide fort de concentration $C_a$ par une base forte $C_b$ (stœchiométrie $1:1$), que vaut $C_a$ à l'équivalence ?",
        options: [
          "$\\frac{C_b V_a}{V_{bE}}$",
          "$\\frac{C_b V_{bE}}{V_a}$",
          "$C_b + V_{bE}$",
          "$\\frac{V_a}{C_b V_{bE}}$",
        ],
        correctOptionIndex: 1,
        hints: [
          "À l'équivalence, $n_a = n_b$ donc $C_a V_a = C_b V_{bE}$.",
          "Divise chaque membre par $V_a$.",
        ],
        solution:
          "À l'équivalence, $C_a V_a = C_b V_{bE}$, donc **$C_a = \\frac{C_b V_{bE}}{V_a}$**.",
      },
      {
        id: "ex-pc-chim-3",
        title: "Lecture de t1/2 et évolution cinétique",
        kind: "guided",
        difficulty: "Bac",
        prompt:
          "Expliquer comment déterminer graphiquement $t_{1/2}$ sur une courbe $x(t)$ et justifier pourquoi la vitesse volumique diminue au fil du temps.",
        hints: [
          "Repère d'abord l'asymptote horizontale donnant $x_f$ (ou $x_{\\max}$ si la transformation est totale).",
          "Divise par $2$, lis l'abscisse correspondante, puis relie la diminution de vitesse aux concentrations des réactifs.",
        ],
        solution:
          "1. On lit l'avancement final $x_f$ sur le palier de la courbe $x(t)$.\n2. On place $\\frac{x_f}{2}$ sur l'axe des ordonnées et on projette sur l'axe des temps pour lire $t_{1/2}$.\n3. La vitesse volumique $v(t) = \\frac{1}{V}\\frac{dx}{dt}$ diminue car les réactifs sont consommés : leur concentration décroît, réduisant la fréquence des chocs efficaces.",
      },
    ],
  },
];

export function getChaptersForTrack(track: Track, subject?: Subject): ChapterModule[] {
  return CURRICULUM_2BAC.filter(
    (ch) => ch.tracks.includes(track) && (!subject || ch.subject === subject),
  );
}

export function findChapter(chapterId?: string | null): ChapterModule | undefined {
  if (!chapterId) return undefined;
  return CURRICULUM_2BAC.find((ch) => ch.id === chapterId);
}

export function evaluateNumericAnswer(rawInput: string, exercise: ExerciseItem): boolean {
  const normalized = rawInput.trim().replace(",", ".").replace(/\s+/g, "");
  if (!normalized || !exercise.acceptedAnswers?.length) return false;
  const parsedInput = parseMathNumber(normalized);
  for (const candidate of exercise.acceptedAnswers) {
    const cleanCandidate = candidate.trim().replace(",", ".").replace(/\s+/g, "");
    if (normalized.toLowerCase() === cleanCandidate.toLowerCase()) return true;
    const parsedCandidate = parseMathNumber(cleanCandidate);
    const tol = exercise.numericTolerance ?? 0.01;
    if (parsedInput !== null && parsedCandidate !== null) {
      if (Math.abs(parsedInput - parsedCandidate) <= tol) return true;
    }
  }
  return false;
}

function parseMathNumber(value: string): number | null {
  if (/^[+-]?\d+(\.\d+)?$/.test(value)) {
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  }
  const frac = value.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) return num / den;
  }
  return null;
}

export function isCardDue(state: FlashcardState | undefined, now = new Date()): boolean {
  if (!state) return true;
  if (state.status === "learning") return true;
  const due = new Date(state.nextReviewAt).getTime();
  return !Number.isFinite(due) || due <= now.getTime();
}

export function nextFlashcardState(
  previous: FlashcardState | undefined,
  remembered: boolean,
  now = new Date(),
): FlashcardState {
  const prevStreak = previous?.streak ?? 0;
  const streak = remembered ? prevStreak + 1 : 0;
  const intervalDays = remembered ? Math.min(30, Math.pow(2, Math.min(streak - 1, 4))) : 0;
  const nextReview = new Date(now.getTime() + intervalDays * 86_400_000).toISOString();
  return {
    status: remembered ? "mastered" : "learning",
    streak,
    nextReviewAt: nextReview,
    lastReviewedAt: now.toISOString(),
  };
}

export function computeChapterStats(chapter: ChapterModule, progress: LearningProgress) {
  const lessonRead = Boolean(progress.lessonsRead[chapter.id]);
  const totalCards = chapter.cards.length;
  const masteredCards = chapter.cards.filter(
    (card) => progress.cards[card.id]?.status === "mastered",
  ).length;
  const dueCards = chapter.cards.filter((card) => isCardDue(progress.cards[card.id])).length;
  const totalExercises = chapter.exercises.length;
  const solvedExercises = chapter.exercises.filter(
    (ex) => progress.exercises[ex.id]?.solved,
  ).length;

  const weightTotal = 1 + totalCards + totalExercises;
  const weightDone = (lessonRead ? 1 : 0) + masteredCards + solvedExercises;
  const masteryPercent = weightTotal > 0 ? Math.round((weightDone / weightTotal) * 100) : 0;

  return {
    lessonRead,
    totalCards,
    masteredCards,
    dueCards,
    totalExercises,
    solvedExercises,
    masteryPercent,
  };
}

export function computeOverallProgress(chapters: ChapterModule[], progress: LearningProgress) {
  let lessonsRead = 0;
  let totalCards = 0;
  let masteredCards = 0;
  let dueCards = 0;
  let totalExercises = 0;
  let solvedExercises = 0;

  for (const ch of chapters) {
    const s = computeChapterStats(ch, progress);
    if (s.lessonRead) lessonsRead += 1;
    totalCards += s.totalCards;
    masteredCards += s.masteredCards;
    dueCards += s.dueCards;
    totalExercises += s.totalExercises;
    solvedExercises += s.solvedExercises;
  }

  const totalUnits = chapters.length + totalCards + totalExercises;
  const completedUnits = lessonsRead + masteredCards + solvedExercises;
  const masteryPercent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  return {
    lessonsRead,
    totalChapters: chapters.length,
    totalCards,
    masteredCards,
    dueCards,
    totalExercises,
    solvedExercises,
    masteryPercent,
  };
}

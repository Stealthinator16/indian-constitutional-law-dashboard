import type { EssayDetail } from './essayTypes';

export const ESSAYS_08_14: Record<string, EssayDetail> = {
  'hc-emergencies': {
    slug: 'hc-emergencies',
    leadSummary:
      'During the 2020 COVID-19 lockdown, several Indian High Courts won widespread praise for demanding sworn affidavits and issuing iterative relief orders while the Supreme Court deferred to the Union government. Auditing 108 verified non-COVID emergency rulings from 2019 to 2026 across nine High Courts and the Supreme Court shows that this High Court advantage did not survive outside the pandemic: High Courts granted substantive relief in 59.5% of emergencies compared with 82.4% at the Supreme Court, and intervened in just 14.3% of demolition challenges.',
    scopeLine:
      '108 verified non-COVID emergency rulings (74 High Court across 9 states, 34 Supreme Court), 2019 to 2026, with a 48-case blind double-coding audit.',
    openingSections: [
      {
        heading: 'The Pandemic Reputation and the Non-COVID Test',
        paragraphs: [
          'In the spring of 2020, when a sudden nationwide lockdown stranded millions of migrant workers and overwhelmed public hospitals, Indian constitutional commentary noticed an unusual institutional reversal. While the Supreme Court largely accepted the Union government\'s assurances on testing, migrant transport, and emergency relief, benches in Gujarat, Karnataka, Bombay, and Odisha demanded sworn compliance reports, questioned official circulars, and stayed on top of local administrators through repeated hearings. Scholars and practicing lawyers began calling the High Courts India\'s true first line of defense for Article 21 rights.',
          'A once-in-a-century lockdown, however, is a difficult basis for a permanent institutional claim. To test whether High Courts really outperform the Supreme Court once ordinary dockets resume, this study examines three everyday rights emergencies decided between 2019 and 2026: preventive detention under the Jammu and Kashmir Public Safety Act, the National Security Act, COFEPOSA, PITNDPS, and state Goondas laws; municipal and punitive demolitions carried out without proper notice or hearing; and internet shutdowns or Section 144 prohibitory bans.',
          'If the High Court advantage observed in 2020 were a durable structural feature of Indian public law, state High Courts should grant relief at least as often as the Supreme Court in these urgent disputes, enforce procedural safeguards more reliably, and defer less often to executive claims of urgency or subjective satisfaction. Testing that claim requires looking beyond famous orders discussed in newspapers to a systematic, neutrally collected archive of everyday emergency rulings.',
        ],
      },
      {
        heading: 'Building and Auditing the 108-Judgment Emergency Corpus',
        paragraphs: [
          'To avoid cherry-picking headline controversies, we drew judgments directly from the public AWS Open Data archives for the Supreme Court of India and twelve major High Court benches covering 2019 to 2026. Metadata screens filtered for preventive detention, punitive or municipal demolitions, and internet or Section 144 restrictions. After downloading the underlying PDFs, extracting full text, and removing duplicate companion orders with identical text hashes, 137 candidate judgments entered human-supervised review.',
          'Following pre-specified inclusion rules, 29 candidates were excluded because they turned out to be private landlord-tenant disputes, routine criminal revisions mentioning Section 144 only in passing, or proceedings where no live executive coercive measure was challenged. That left 108 verified emergency-rights judgments: 34 from the Supreme Court and 74 spanning nine High Courts (Jammu & Kashmir and Ladakh with 28 cases, Bombay with 15, Madras with 10, Kerala with 8, Delhi with 6, Karnataka with 4, and one each from Allahabad, Calcutta, and Punjab & Haryana). By subject, 90 rulings involve preventive detention, 17 involve demolitions, and 1 involves internet and Section 144 restrictions (Anuradha Bhasin v. Union of India).',
          'Each judgment was coded on five concrete questions: whether full, partial, or no relief was granted; whether the bench actively enforced a constitutional or statutory safeguard such as Article 22(5) document supply or prior show-cause notice; whether an interim stay was recorded; and whether the court deferred to executive assertions without independent evidentiary scrutiny. A second coder independently blind-coded a stratified sample of 48 cases, achieving 95.8% agreement on inclusion, 100% agreement on emergency domain and binary relief among jointly included cases, 97.9% agreement on procedural safeguards, and 91.7% agreement on state deference.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Substantive Emergency Relief Across High Courts (Benches with 4+ Cases)',
      maxScale: 100,
      bars: [
        {
          label: 'Karnataka High Court',
          sublabel: '3 of 4 emergency petitions granted relief',
          value: 75.0,
          displayValue: '75.0%',
          tone: 'slate',
        },
        {
          label: 'Madras High Court',
          sublabel: '7 of 10 emergency petitions granted relief',
          value: 70.0,
          displayValue: '70.0%',
          tone: 'slate',
        },
        {
          label: 'Kerala High Court',
          sublabel: '5 of 8 emergency petitions granted relief',
          value: 62.5,
          displayValue: '62.5%',
          tone: 'ink',
        },
        {
          label: 'J&K and Ladakh High Court',
          sublabel: '17 of 28 emergency petitions granted relief',
          value: 60.7,
          displayValue: '60.7%',
          tone: 'ink',
        },
        {
          label: 'Bombay High Court',
          sublabel: '8 of 15 emergency petitions granted relief',
          value: 53.3,
          displayValue: '53.3%',
          tone: 'stone',
        },
        {
          label: 'Delhi High Court',
          sublabel: '2 of 6 emergency petitions granted relief',
          value: 33.3,
          displayValue: '33.3%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'Supreme Court vs. High Courts Across Non-COVID Rights Emergencies (2019 to 2026)',
      columns: ['Outcome or Subgroup', 'High Courts vs. Supreme Court', 'Gap / Rate'],
      rows: [
        {
          measure: 'Any Substantive Relief (All 108 Cases)',
          comparison: 'High Courts 44/74 (59.5%) vs. Supreme Court 28/34 (82.4%)',
          figure: '-22.9 pp',
          highlight: true,
        },
        {
          measure: 'Full Outright Relief (All 108 Cases)',
          comparison: 'High Courts 42/74 (56.8%) vs. Supreme Court 24/34 (70.6%)',
          figure: '-13.8 pp',
        },
        {
          measure: 'Procedural Safeguard Enforced',
          comparison: 'High Courts 43/74 (58.1%) vs. Supreme Court 27/34 (79.4%)',
          figure: '-21.3 pp',
          highlight: true,
        },
        {
          measure: 'Deference to Executive Assertions',
          comparison: 'High Courts 18/74 (24.3%) vs. Supreme Court 4/34 (11.8%)',
          figure: '+12.6 pp',
        },
        {
          measure: 'Preventive Detention Relief (90 Cases)',
          comparison: 'High Courts 43/67 (64.2%) vs. Supreme Court 18/23 (78.3%)',
          figure: '-14.1 pp',
        },
        {
          measure: 'Demolition Relief (17 Cases)',
          comparison: 'High Courts 1/7 (14.3%) vs. Supreme Court 9/10 (90.0%)',
          figure: '-75.7 pp',
          highlight: true,
        },
        {
          measure: 'Interim Stays Recorded in Final Orders',
          comparison: 'High Courts 4/74 (5.4%) vs. Supreme Court 3/34 (8.8%)',
          figure: '-3.4 pp',
        },
      ],
    },
    closingSections: [
      {
        heading: 'Where the High Court Deficit Appears, and Where It Softens',
        paragraphs: [
          'Across all 108 emergencies, the data refute the idea that High Courts outperform the Supreme Court outside COVID-19. High Courts granted full or partial relief in 59.5% of cases (44 of 74), trailing the Supreme Court\'s 82.4% (28 of 34) by 22.9 percentage points. High Courts also enforced procedural safeguards less often (58.1% vs. 79.4%) and deferred to executive assertions roughly twice as often (24.3% vs. 11.8%). Even after holding emergency domain and decision year constant, High Court adjudication remained tied to sharply lower odds of both any relief and full outright relief.',
          'Breaking the numbers apart by domain reveals an important nuance. In demolition challenges (17 cases), the gap is dramatic: the Supreme Court granted relief in 9 of 10 cases (90.0%) and enforced prior-notice safeguards in 8 of 10 (80.0%), whereas High Courts granted relief in only 1 of 7 cases (14.3%, a partial withdrawal with liberty in Punjab & Haryana) and granted outright permanent relief in zero cases. In preventive detention (90 cases), however, the High Court deficit is narrower (64.2% vs. 78.3%, a 14.1-point gap) and less certain on its own, because High Courts routinely quash detention orders when administrators miss strict Article 22(5) paperwork deadlines.',
          'Just as revealing is the consistency across states. One might suspect that a single unusually deferential bench dragged down the High Court average. Instead, relief rates across the nine High Courts cluster within a fairly tight band, from 33.3% in Delhi and 53.3% in Bombay to 60.7% in Jammu & Kashmir, 62.5% in Kerala, 70.0% in Madras, and 75.0% in Karnataka, with no meaningful divergence across benches. The hesitation to override executive urgency is institutional rather than confined to one state.',
        ],
      },
      {
        heading: 'Honest Caveats on Docket Selection and Archive Coverage',
        paragraphs: [
          'Three structural caveats must be weighed before drawing sweeping conclusions about judicial courage. First, Supreme Court appeals under Article 136 are filtered through special leave: petitions that reach a full reasoned hearing in New Delhi are often stronger cases or systemic challenges where a High Court already refused relief, whereas High Court writ dockets under Article 226 absorb the entire unfiltered volume of routine municipal encroachment disputes and local detention petitions. Comparing the two tiers therefore measures realized relief at each level rather than identical pools of cases.',
          'Second, the verified corpus is heavily weighted toward preventive detention (90 of 108 cases, or 83.3%). Internet shutdowns and Section 144 constitutional challenges yielded only a single verified merits judgment (Anuradha Bhasin) in the public archive once routine property and criminal-revision mentions of Section 144 were screened out. Third, public judgment repositories capture reasoned final merits disposals far more reliably than brief oral or daily interim-stay orders, which likely understates how often judges grant short-term protection at initial admission hearings.',
          'Even with those qualifications, the institutional takeaway is straightforward. The dialogic High Court activism documented during the 2020 pandemic was a crisis-specific episode rather than a permanent shift in Indian public law. For ordinary citizens facing an overnight demolition or sudden detention who cannot afford to travel to New Delhi, state High Courts remain a far less reliable shield than the pandemic narrative suggested.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Abdul Rashid Lone v. Union Territory of J&K',
        courtAndYear: 'Jammu & Kashmir and Ladakh High Court, 2024',
        whatHappened:
          'When High Courts do grant relief in preventive detention emergencies, they rely heavily on strict Article 22(5) and statutory checks. Here, the bench ordered release after discovering that authorities had kept the detainee in illegal confinement even after the government itself had revoked the detention order, releasing him only when produced before the court.',
      },
      {
        caseName: 'Shashank Singh Mourya v. Union of India',
        courtAndYear: 'Calcutta High Court, 2022',
        whatHappened:
          'Illustrating the deference side of High Court practice, the bench upheld a preventive detention order by accepting the detaining authority\'s subjective satisfaction on past FIRs and smuggling allegations, finding a live link without probing the underlying administrative delay.',
      },
      {
        caseName: 'Municipal Corporation of Greater Mumbai v. Sunbeam High Tech Developers',
        courtAndYear: 'Supreme Court of India, 2019',
        whatHappened:
          'In sharp contrast to routine High Court refusals in municipal demolition writs, the Supreme Court faulted civic authorities for demolishing structures without following statutory notice and hearing rules, reinforcing the 90.0% intervention rate seen in apex demolition appeals.',
      },
    ],
  },

  'fact-finding': {
    slug: 'fact-finding',
    leadSummary:
      'Constitutional writ courts are meant to review the legality of State action on an established record, yet citizens routinely bring urgent Article 32 petitions where the government flatly denies what happened on the ground. Across 187 neutrally sampled Supreme Court writ judgments from 2000 to 2026 (including 122 with disputed material facts), benches bypassed adversarial fact-finding in 59.0% of disputed cases, but executive shortcuts and court-appointed committees pulled outcomes in completely opposite directions.',
    scopeLine:
      '187 Supreme Court constitutional writs (122 with disputed material facts), 2000 to 2026, audited with a 52-case blind double-coding check.',
    openingSections: [
      {
        heading: 'The Republic of Writs and the Fact-Finding Collapse Debate',
        paragraphs: [
          'Indian writ jurisdiction was designed around a simple division of labor: trial courts and statutory tribunals hear witnesses, allow cross-examination, and settle contested facts, while constitutional benches under Articles 32 and 226 decide whether State action complies with the Constitution. Over the past twenty-five years, however, the Supreme Court has increasingly taken up high-stakes writ petitions where the core disagreement is factual, ranging from staged police encounters and custodial disappearances to environmental clearances, biometric welfare exclusions, and electoral roll defects.',
          'A recurring critique on the Indian Constitutional Law and Philosophy blog argues that the Court resolves these factual disputes through a flawed procedural compromise. Rather than remitting contested facts to a trial forum or enforcing adversarial proof, benches act as first-and-final fact-finders on thin paper records. Critics identify three shortcuts: accepting unverified state affidavits or oral assurances at face value, reading sealed covers and confidential official memos that petitioners never get to see, or delegating factual inquiry to court-appointed committees and amici curiae without cross-examination.',
          'Famous episodes such as the Judge Loya inquiry, the Aadhaar litigation, and Rafale show what can go wrong when a constitutional court abandons adversarial testing. Yet famous controversies cannot tell us how common these shortcuts are across the ordinary constitutional docket, whether all three shortcuts tilt outcomes toward the State, or whether the practice is a recent post-2014 departure.',
        ],
      },
      {
        heading: 'Neutral Stratified Sampling and Blind Reliability Verification',
        paragraphs: [
          'To measure everyday writ practice without selection bias, we screened metadata for all 22,166 Supreme Court judgments published on the AWS Open Data archive between 2000 and 2026. Importantly, the search never filtered on evidentiary buzzwords like sealed cover, amicus, or affidavit, nor on who won. Instead, it selected strictly on neutral markers: writ jurisdiction posture, a State or public authority respondent, and six constitutional domains (environment, custodial and police violence, welfare and digital governance, preventive detention, elections, and public regulatory challenges).',
          'From 421 neutrally screened candidates, we drew a stratified random sample balanced across two eras (2000 to 2013 and 2014 to 2026) and all six domains, downloading and parsing 204 full judgment PDFs with zero missing files. Excluding 17 non-relevant matters (such as private child-custody disputes or non-merits referrals) produced a final corpus of 187 constitutional writ judgments: 86 from 2000 to 2013 and 101 from 2014 to 2026. Of these 187 judgments, 122 (65.2%) involved disputed material facts, while 65 turned purely on questions of law.',
          'A second coder independently blind-coded a stratified random sample of 52 cases without seeing any primary labels. Agreement reached 100% on writ relevance, 98.1% on domain, procedural posture, outcome, and disputed material facts, 92.3% on the six-way evidentiary mechanism, and 94.2% on executive shortcuts. Analyzing the blind coder\'s 31 disputed-fact writs alone reproduced the exact same pattern: executive shortcuts produced pro-State wins in 66.7% of cases compared with 27.3% under all other mechanisms.',
        ],
      },
    ],
    secondaryChart: {
      title: 'How the Supreme Court Handles Disputed Facts (122 Writs) & Posture Split',
      maxScale: 45,
      bars: [
        {
          label: 'Direct Art. 32 / Suo Motu: Committee Rate',
          sublabel: '33 of 95 direct writs used committees (3x Art. 226 appeals)',
          value: 34.7,
          displayValue: '34.7%',
          tone: 'slate',
        },
        {
          label: 'Court-Appointed Committees & Amici',
          sublabel: '36 of 122 disputed writs (only 1 pro-State win)',
          value: 29.5,
          displayValue: '29.5%',
          tone: 'slate',
        },
        {
          label: 'Independent Documentary Record Scrutiny',
          sublabel: '35 of 122 disputed writs (31.4% pro-State)',
          value: 28.7,
          displayValue: '28.7%',
          tone: 'ink',
        },
        {
          label: 'Accepted State Affidavits',
          sublabel: '33 of 122 disputed writs (48.5% pro-State)',
          value: 27.0,
          displayValue: '27.0%',
          tone: 'vermilion',
        },
        {
          label: 'Remand or Trial Inquiry',
          sublabel: '15 of 122 disputed writs (93.3% allowed rebuttal)',
          value: 12.3,
          displayValue: '12.3%',
          tone: 'ink',
        },
        {
          label: 'Art. 226 Appeals: Committee Rate',
          sublabel: '3 of 27 High Court appeals used committees',
          value: 11.1,
          displayValue: '11.1%',
          tone: 'stone',
        },
        {
          label: 'Sealed Covers & Confidential Memos',
          sublabel: '3 of 122 disputed writs (100% pro-State, 0% rebuttal)',
          value: 2.5,
          displayValue: '2.5%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'Evidentiary Mechanisms, Outcomes, and Temporal Stability (122 Disputed-Fact Writs)',
      columns: ['Dimension Tested', 'Observed Breakdown', 'Key Finding'],
      rows: [
        {
          measure: 'Non-Adversarial Mechanisms Combined',
          comparison: '72 of 122 disputed-fact writs (affidavits, sealed covers, committees)',
          figure: '59.0%',
          highlight: true,
        },
        {
          measure: 'Cross-Examination or Rebuttal Permitted',
          comparison: '54 of 122 disputed writs (State wins 36.8% denied vs. 16.7% allowed)',
          figure: '44.3%',
        },
        {
          measure: 'Executive Shortcuts Pro-State Win Rate',
          comparison: '19 of 36 (16/33 affidavits, 3/3 sealed covers) vs. 15/86 others',
          figure: '52.8% vs. 17.4%',
          highlight: true,
        },
        {
          measure: 'Court Committees & Amici Pro-State Win Rate',
          comparison: '1 of 36 pro-State; 19 pro-petitioner and 16 mixed supervisory relief',
          figure: '2.8%',
          highlight: true,
        },
        {
          measure: 'Direct Art. 32 vs. Art. 226 Pro-State Wins',
          comparison: 'Direct Art. 32 / suo motu 22/95 (23.2%) vs. Art. 226 appeals 12/27 (44.4%)',
          figure: '-21.3 pp',
        },
        {
          measure: 'Disputed Facts Share: Pre vs. Post-2014',
          comparison: '49 of 86 writs (2000 to 2013) vs. 73 of 101 writs (2014 to 2026)',
          figure: '57.0% to 72.3%',
        },
        {
          measure: 'Executive Shortcuts: Pre vs. Post-2014',
          comparison: '13 of 49 (26.5%) pre-2014 vs. 23 of 73 (31.5%) post-2014',
          figure: 'Steady (+5.0 pp)',
        },
      ],
    },
    closingSections: [
      {
        heading: 'Why Pooling Non-Adversarial Shortcuts Hides an Institutional Split',
        paragraphs: [
          'The first major lesson of the 122 disputed-fact writs is that lumping all non-adversarial mechanisms together completely hides how power operates inside the Supreme Court. When all three shortcuts are combined, the State wins 27.8% of the time, virtually identical to the 28.0% State win rate under documentary record scrutiny and trial remands. Separating executive-supplied shortcuts from court-appointed intermediaries immediately exposes why: those two mechanisms pull outcomes in opposite directions.',
          'When a bench relies on executive shortcuts (33 accepted state affidavits and 3 sealed covers or confidential memos), the government wins outright in 52.8% of cases (19 of 36), including 100% of sealed-cover rulings and 48.5% of accepted-affidavit rulings, while citizens win outright in only 1 of 36 cases (2.8%). Holding era, procedural posture, and all six subject domains constant, executive shortcuts still raise the State\'s odds of victory more than eightfold compared with adversarial record scrutiny or remand.',
          'By contrast, when the Court replaces adversarial fact-finding with its own expert committees or amici curiae (36 cases, heavily concentrated in environmental writs at 71.0%), the State wins outright in just 1 case (2.8%), while 97.2% end in pro-petitioner or mixed supervisory relief. Committees still strip away trial safeguards (allowing cross-examination in only 27.8% of cases), which validates the procedural critique of inquisitorial judging, yet they operate as tools of judicial intervention rather than executive deference.',
        ],
      },
      {
        heading: 'Exogenous Posture, Temporal Stability, and Honest Limits',
        paragraphs: [
          'Because writing "we accept the State\'s affidavit" is closely tied to ruling in the government\'s favor, we tested an exogenous feature fixed before the bench writes a word: whether the Court sat as a first-instance tribunal under direct Article 32 or suo motu jurisdiction (95 cases) versus hearing an appeal from a High Court Article 226 ruling (27 cases). Direct Article 32 writs used committees more than three times as often (34.7% vs. 11.1%) and disallowed cross-examination more often (every single suo motu writ barred rebuttal), yet produced fewer outright State wins (23.2% vs. 44.4%) because environmental and social-rights PILs dominate that channel. Individual Article 32 writs without committees looked much closer to Article 226 appeals (40.0% vs. 44.4% State wins).',
          'Comparing 2000 to 2013 against 2014 to 2026 yields a second surprise: evidentiary shortcuts are not a recent post-2014 invention. Although disputed material facts grew as a share of the writ docket after 2014 (rising from 57.0% to 72.3%), the Court\'s reliance on non-adversarial shortcuts stayed steady (57.1% vs. 60.3%), executive shortcuts moved only slightly (26.5% vs. 31.5%), and pro-State outcomes in disputed-fact writs did not increase (30.6% vs. 26.0%). Fact-finding collapse is a durable twenty-first-century habit of the Supreme Court.',
          'Four caveats frame these results. First, coding that a bench accepted a state affidavit cannot completely eliminate reverse causality from final judgments alone; tracking filing-stage evidentiary motions would be needed for strict causal proof. Second, the archive covers reported Supreme Court judgments and misses unreported admission-stage dismissals where summary acceptance of oral assurances is likely even higher. Third, explicit sealed-cover rulings (3 cases) and some domain cells are small. Fourth, multi-hearing PILs sometimes mix committees and affidavits across orders. Even so, restoring factual rigor clearly requires binding rules on record disclosure and trial remands, not simply waiting for different judges.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Masooda Parveen v. Union of India',
        courtAndYear: 'Supreme Court of India, 2007',
        whatHappened:
          'Challenging her husband\'s custodial disappearance in Jammu and Kashmir where the original police record was missing, the widow saw the bench read the army\'s confidential file in camera, accept the official version without allowing adversarial inspection, and dismiss the writ, exemplifying the 100% State win rate in sealed-cover rulings.',
      },
      {
        caseName: 'Extra Judicial Execution Victim Families Association (EEVFAM) v. Union of India',
        courtAndYear: 'Supreme Court of India, 2016',
        whatHappened:
          'Showing how court-appointed fact-finding diverges sharply from executive shortcuts, the bench rejected routine state magisterial inquiries and relied on the Justice Hegde Commission, the amicus curiae, and NHRC records to order independent scrutiny of alleged fake encounters in Manipur.',
      },
      {
        caseName: 'Beenu Rawat v. Union of India',
        courtAndYear: 'Supreme Court of India, 2013',
        whatHappened:
          'When judges test official affidavits against primary evidence instead of accepting them at face value, executive narratives routinely break down. Here, police video footage directly contradicted Delhi Police\'s counter-affidavit alleging crowd violence, leading the Court to order an independent inquiry and compensation.',
      },
    ],
  },

  'guidelines-impunity': {
    slug: 'guidelines-impunity',
    leadSummary:
      'For three decades, India\'s Supreme Court has responded to custodial torture, unlawful arrests, encounter killings, and punitive demolitions by issuing detailed prospective guidelines. Tracking 155 verified follow-on enforcement orders from 2014 to 2026 across the Supreme Court and seven High Courts shows that 76.8% end in mere paper reminders, only 1.3% order contempt or criminal prosecution, and even when judges explicitly find that officials broke the rules, personal accountability follows in just one in five cases.',
    scopeLine:
      '155 follow-on enforcement orders across 6 landmark guideline regimes (34 Supreme Court, 121 High Court), 2014 to 2026, with a 45-case blind audit.',
    openingSections: [
      {
        heading: 'Governance by Guidelines and the Impunity Critique',
        paragraphs: [
          'Whenever systemic state abuse reaches India\'s highest court, the signature judicial response has been to draft a comprehensive list of prospective rules. The Supreme Court set out arrest safeguards against custodial torture in D.K. Basu (1997), structural police-reform directives in Prakash Singh (2006), limits on routine arrests under Section 41A in Arnesh Kumar (2014), sixteen-point investigation rules for encounter killings in PUCL v. State of Maharashtra (2014), anti-lynching duties in Tehseen S. Poonawalla (2018), and prior-notice rules against punitive bulldozer demolitions in November 2024.',
          'Constitutional critics have long argued that this guideline model fails to deter abuse and can quietly legitimize impunity. When courts respond to unlawful state violence by circulating fresh circulars instead of punishing officials who broke the law, illegal conduct is reframed as an administrative lapse to be corrected next time. In follow-on litigation, critics contend, benches rarely hold officers in contempt, order criminal prosecutions, or recover compensation from erring officials\' salaries; instead, they dispose of petitions by reiterating the same rules and telling citizens to approach a magistrate or local authority.',
          'Until now, that critique rested mainly on notorious individual episodes. This study tests it systematically by asking what actually happens when citizens return to court alleging that police or municipal officials defied these six binding Supreme Court regimes.',
        ],
      },
      {
        heading: 'How the 155 Follow-On Orders Were Collected and Verified',
        paragraphs: [
          'We scanned all 9,830 Supreme Court judgments published on the AWS Open Data archive between 2014 and 2026, filtering for criminal appeals, criminal writs, contempt petitions, and state-action writs (3,373 candidates), extracting full text, and matching exact citations to the six landmark regimes. In parallel, we targeted criminal writ, contempt, and municipal demolition dockets across major High Courts in the public S3 archive using the same citation rules.',
          'After text-hash deduplication, 197 unique judgments entered review. Following our pre-specified codebook, 42 rulings were excluded because they were the original guideline-creating judgments themselves or passing citations in unrelated disputes. Notably, all eight raw citations to Tehseen Poonawalla fell into this excluded group, leaving zero substantive follow-on enforcement orders in that family. The final analytical corpus contains 155 genuine follow-on proceedings: 34 from the Supreme Court and 121 from seven High Courts (92 Allahabad, 18 Delhi, 5 Kerala, 2 Gujarat, 2 Punjab & Haryana, 1 Bombay, and 1 Patna).',
          'Each order was coded for guideline family, whether the bench found a violation, found compliance, or left violation undecided, the primary remedy tier, and whether any personal consequence (contempt, prosecution, departmental inquiry, or salary recovery) was imposed on an officer. A second coder independently blind-coded a stratified sample of 45 cases across all families and both court tiers, achieving 97.8% to 100% agreement across all variables and 100% agreement on every substantive field among jointly included cases.',
        ],
      },
    ],
    secondaryChart: {
      title: 'When Courts Explicitly Find a Violation (24 Orders) & High Court vs. SC Split',
      maxScale: 100,
      bars: [
        {
          label: 'High Courts: Paper Reiteration (All 121)',
          sublabel: '110 of 121 High Court orders ended in reminders or liberty',
          value: 90.9,
          displayValue: '90.9%',
          tone: 'vermilion',
        },
        {
          label: 'Confirmed Breach: Victim Relief Only',
          sublabel: '15 of 24 proven breaches gave bail, quashing, or State-paid funds',
          value: 62.5,
          displayValue: '62.5%',
          tone: 'slate',
        },
        {
          label: 'Supreme Court: Paper Reiteration (All 34)',
          sublabel: '9 of 34 apex orders ended in paper reminders',
          value: 26.5,
          displayValue: '26.5%',
          tone: 'ink',
        },
        {
          label: 'Confirmed Breach: Still Paper Reiteration',
          sublabel: '6 of 24 proven breaches ended with mere compliance reminders',
          value: 25.0,
          displayValue: '25.0%',
          tone: 'vermilion',
        },
        {
          label: 'Confirmed Breach: Any Officer Accountability',
          sublabel: '5 of 24 proven breaches sanctioned or inquired into an officer',
          value: 20.8,
          displayValue: '20.8%',
          tone: 'stone',
        },
        {
          label: 'Confirmed Breach: Contempt or Prosecution',
          sublabel: 'Just 2 of 24 proven breaches ordered contempt or prosecution',
          value: 8.3,
          displayValue: '8.3%',
          tone: 'ink',
        },
      ],
    },
    findingsTable: {
      title: 'Follow-On Enforcement Across 6 Guideline Regimes and Court Tiers (155 Orders)',
      columns: ['Subgroup or Outcome', 'Observed Counts', 'Rate'],
      rows: [
        {
          measure: 'Violation Left Undecided (All 155 Orders)',
          comparison: '122 undecided, 24 explicit violation found, 9 no violation',
          figure: '78.7%',
          highlight: true,
        },
        {
          measure: 'Paper Reiteration or Liberty (All 155 Orders)',
          comparison: '119 of 155 orders disposed without concrete sanctions or relief',
          figure: '76.8%',
          highlight: true,
        },
        {
          measure: 'Contempt or Prosecution Ordered (All 155)',
          comparison: '2 of 155 orders (both at Supreme Court; 0 of 121 in High Courts)',
          figure: '1.3%',
          highlight: true,
        },
        {
          measure: 'Any Personal Officer Accountability (All 155)',
          comparison: '5 of 155 orders (3 Supreme Court, 2 High Courts)',
          figure: '3.2%',
        },
        {
          measure: 'Arnesh Kumar Arrest Guidelines (117 Orders)',
          comparison: '99 paper reiteration (84.6%), 12 victim relief, 1 officer sanction',
          figure: '0.9% sanctioned',
        },
        {
          measure: 'D.K. Basu Custodial Safeguards (17 Orders)',
          comparison: '13 violations found (76.5%), 7 victim relief, 3 officer sanctions',
          figure: '17.6% sanctioned',
        },
        {
          measure: '2024 Demolition Guidelines (16 Orders)',
          comparison: '14 paper reiteration (87.5%), 1 victim relief, 1 contempt/prosecution',
          figure: '87.5% paper',
        },
        {
          measure: 'High Courts vs. Supreme Court Tangible Relief',
          comparison: 'High Courts 7/121 (5.8%) vs. Supreme Court 18/34 (52.9%)',
          figure: '91% lower odds',
        },
      ],
    },
    closingSections: [
      {
        heading: 'Two Bottlenecks: Refusing to Decide and Shielding Officers',
        paragraphs: [
          'The data reveal two distinct bottlenecks that turn binding Supreme Court guidelines into routine administrative reminders. The first bottleneck is avoidance at the merits stage: in 78.7% of follow-on proceedings (122 of 155), courts never decide whether a guideline violation happened at all. Instead, benches dispose of the petition by repeating the Supreme Court\'s instructions and sending the citizen away. This funnel is most pronounced in Arnesh Kumar arrest-notice petitions (84.6% paper reiteration across 117 orders) and post-November 2024 demolition writs (87.5% paper reiteration across 16 orders).',
          'The second bottleneck appears even after a citizen clears the highest hurdle and persuades a judge to record an explicit violation (24 orders). In 62.5% of confirmed violations (15 of 24), courts grant victim-side relief such as bail, quashing an illegal arrest, or awarding compensation paid out of the public treasury, without imposing any consequence on the officer who broke the law. Remarkably, in another 25.0% of confirmed breaches (6 of 24), courts still dispose of the case with fresh compliance reminders. Personal officer accountability occurs in just 20.8% (5 of 24) of proven violations, and formal contempt or criminal prosecution in just 8.3% (2 of 24).',
          'Institutional tier drives the paper-compliance funnel sharply. High Courts dispose of 90.9% (110 of 121) of follow-on petitions through paper reiteration, compared with 26.5% (9 of 34) at the Supreme Court, a massive 64.4 percentage-point gap. Even after adjusting for guideline family, whether a violation was found, and time period, High Courts carry nearly 18 times the odds of paper compliance and 91% lower odds of granting tangible relief than the Supreme Court.',
        ],
      },
      {
        heading: 'The Instant Demolition Funnel and Honest Caveats',
        paragraphs: [
          'How quickly prospective guidelines turn into disposal boilerplate is vividly illustrated by the November 2024 bulldozer demolition ruling. On 13 November 2024, the Supreme Court issued detailed prior-notice and hearing directives. The very next day, the Delhi High Court disposed of a demolition writ without deciding legality by instructing the municipal corporation to "have due regard to the judgment of the Supreme Court delivered yesterday." Across December 2024 and January 2025, the same "bearing in mind" formula disposed of petition after petition without restraining authorities or checking whether notice had been served.',
          'Three caveats qualify these findings. First, our High Court archive is heavily weighted toward Allahabad (92 orders) and Delhi (18 orders) because those courts publish high volumes of criminal writ and municipal orders in the open S3 repository; other High Courts may have different disposal mixes, though all seven sampled High Courts point in the same direction. Second, Prakash Singh (3 orders) and PUCL encounter killings (2 orders) yielded very few digitized follow-on orders, and Tehseen Poonawalla yielded zero substantive follow-on orders after excluding incidental citations. Third, printed orders cannot capture stern oral warnings delivered from the bench.',
          'Even with those caveats, the empirical message is unambiguous. Across 155 follow-on orders, only five imposed personal accountability on erring officials, and only two ordered criminal prosecution or departmental action. When taxpayers foot the bill for compensation and courts recycle guidelines on paper, prospective rules convert constitutional violations into a costless administrative routine.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Nitin v. Municipal Corporation of Delhi',
        courtAndYear: 'Delhi High Court, 14 November 2024',
        whatHappened:
          'Decided literally one day after the Supreme Court\'s landmark bulldozer demolition guidelines, the High Court disposed of a demolition challenge without deciding whether municipal action was lawful, simply directing officials to "have due regard to the judgment of the Supreme Court delivered yesterday," launching a wave of routine "bear in mind" disposals.',
      },
      {
        caseName: 'Paramvir Singh Saini v. Baljit Singh',
        courtAndYear: 'Supreme Court of India, 2020',
        whatHappened:
          'Even after explicitly recording that "nothing substantial has been done in this regard for a period of over two and a half years" to install police-station CCTV cameras under custodial-safeguard directives, the bench did not initiate contempt and instead directed states again to implement the order "as soon as possible."',
      },
      {
        caseName: 'Khursheed Ahmad Chohan v. Union Territory of Jammu and Kashmir',
        courtAndYear: 'Supreme Court of India, 2025',
        whatHappened:
          'One of only two orders in the entire 155-case corpus to cross the prosecution threshold. Confronting severe custodial torture, the Supreme Court ordered a CBI investigation and directed that the responsible police officers be arrested within one month, proving how rare true officer accountability remains.',
      },
    ],
  },

  'threshold-avoidance': {
    slug: 'threshold-avoidance',
    leadSummary:
      'Indian constitutional lawyers treat socio-economic right-reframing, the essential religious practices test, the strict Watali anti-terror bail bar, and hands-off security scrutiny as four separate doctrinal problems. Harmonizing 1,531 verified observations across 876 unique case clusters from 1938 to 2026 reveals a single recurring architecture: 52.6% of all State or opponent victories (370 of 704) happen at preliminary threshold doorways before judges ever weigh the merits or apply proportionality.',
    scopeLine:
      '1,531 harmonized observations (1,509 deduplicated across 876 unique case clusters), 1938 to 2026, plus an external 176-case replication check.',
    openingSections: [
      {
        heading: 'Four Doctrines, One Adjudicative Mechanism',
        paragraphs: [
          'Constitutional review normally unfolds in two steps. At Stage 1, the doorway or threshold stage, a court decides whether a fundamental right is engaged, whether a contested religious practice falls inside constitutional protection, or whether judges are permitted to look behind the prosecution\'s chargesheet. Only at Stage 2, the merits stage, does the court weigh evidence and ask whether the State\'s restriction was necessary and proportionate.',
          'Because Stage 2 balancing forces governments to justify restrictions with facts, judges facing sensitive disputes have a powerful institutional incentive to resolve cases at Stage 1 instead. Lawyers encounter these early exits under different names in different chapters of constitutional law: declaring that receiving foreign funding or welfare benefits is not a fundamental right in socio-economic disputes; labelling a ritual "not essential" under Articles 25 and 26; invoking NIA v. Watali to take a UAPA chargesheet at face value; or shifting to hands-off deference in national-security and federalism cases.',
          'Studying each doctrine in isolation makes these exits look like unrelated quirks. This study combines four verified empirical datasets under one unified roof to ask whether threshold avoidance is actually the primary channel through which the State wins in Indian constitutional adjudication, and whether the Supreme Court\'s 2017 turn to proportionality in Puttaswamy did anything to shrink it.',
        ],
      },
      {
        heading: 'Harmonizing 1,531 Records and Separating Tier A from Tier B',
        paragraphs: [
          'Every observation comes from four completed, independently verified datasets with full provenance: 189 Indian socio-economic and speech/privacy rulings (2006 to 2026, excluding South African cases); 828 religious-practice claims clustered inside 196 Essential Religious Practices judgments (1938 to 2026); 189 UAPA bail orders across High Courts and the Supreme Court (2019 to 2026); and 325 Supreme Court Core-Periphery judgments across 324 clusters (2019 to 2026). Automated title-and-year matching uncovered exactly 22 Supreme Court UAPA decisions that appeared in both the UAPA and Core-Periphery corpora; we linked them under shared cluster IDs and verified every pooled number both before (1,531 records) and after deduplication (1,509 records).',
          'A disciplined empirical study must be honest about circularity. In two domains, the threshold label and the final outcome are tightly coupled when read retrospectively from an opinion: benches applying strict Watali review deny bail 98.0% of the time (50 of 51), and Supreme Court benches coded as applying deferential scrutiny rule for the State 100.0% of the time (74 of 74). Treating those figures as proof that deference "causes" a State win would be circular.',
          'We therefore divide the four domains into two explicit tiers. Tier A (1,017 observations across 385 clusters) covers socio-economic right-reframing and religious essentiality gates, where claimants still sometimes prevail on alternative grounds and where pre-adjudication textual cues in religious scriptures allow an independent, exogenous test. Tier B (514 observations) covers strict Watali blocks and deferential Supreme Court scrutiny, which we treat strictly as descriptive doctrinal accounting: measuring how State victories are routed on the record rather than claiming a causal effect.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Share of State or Opponent Wins Routed Through Threshold Exits by Domain',
      maxScale: 100,
      bars: [
        {
          label: 'ERP Decided Claims Only',
          sublabel: '229 of 236 losses routed through "not essential" gate',
          value: 97.0,
          displayValue: '97.0%',
          tone: 'vermilion',
        },
        {
          label: 'SC Periphery Only (Security & Prerogative)',
          sublabel: '59 of 64 State wins routed through deferential posture',
          value: 92.2,
          displayValue: '92.2%',
          tone: 'vermilion',
        },
        {
          label: 'UAPA Section 43D(5) Bail Only',
          sublabel: '48 of 67 bail denials routed through strict Watali bar',
          value: 71.6,
          displayValue: '71.6%',
          tone: 'vermilion',
        },
        {
          label: 'ERP All Claims (828 Claims)',
          sublabel: '229 of 416 claimant losses via "not essential" gate',
          value: 55.0,
          displayValue: '55.0%',
          tone: 'slate',
        },
        {
          label: 'SER India Broad Exit (Incl. No Standard)',
          sublabel: '28 of 54 State wins via reframing or unstated standard',
          value: 51.8,
          displayValue: '51.8%',
          tone: 'slate',
        },
        {
          label: 'SER India Explicit Right-Reframing',
          sublabel: '17 of 54 State wins declared no right engaged',
          value: 31.5,
          displayValue: '31.5%',
          tone: 'ink',
        },
        {
          label: 'SC Core Only (Speech, Privacy & Liberty)',
          sublabel: 'Only 15 of 75 State wins used deferential threshold exit',
          value: 20.0,
          displayValue: '20.0%',
          tone: 'stone',
        },
      ],
    },
    findingsTable: {
      title: 'Threshold Exits Across Tier A Framing Gates, Tier B Channels, and Post-2017 Trends',
      columns: ['Domain or Test', 'Counts and Comparison', 'Result'],
      rows: [
        {
          measure: 'Pooled Share of State Wins via Exits',
          comparison: '370 of 704 State/opponent wins (deduplicated 366 of 695)',
          figure: '52.6% (52.7%)',
          highlight: true,
        },
        {
          measure: 'Tier A Framing Gates State-Win Premium',
          comparison: 'SER + ERP (1,017 obs, 385 clusters): 89.8% exit vs. 30.1% non-exit',
          figure: '+58.1 pp clustered',
          highlight: true,
        },
        {
          measure: 'Exogenous Scriptural Cue in ERP',
          comparison: 'Non-obligatory source text: 78.8% rejected vs. 26.5% obligatory',
          figure: '+52.2 pp rejected',
          highlight: true,
        },
        {
          measure: 'Tier B Descriptive Channel Accounting',
          comparison: 'UAPA Watali (50/51) + SC Deferential (74/74) = 124 of 125 State wins',
          figure: '99.2% coupled',
        },
        {
          measure: 'External Replication (Executive Court)',
          comparison: '176 non-overlapping SC cases: 85.0% (17/20) vs. 20.5% (32/156)',
          figure: '+64.5 pp',
        },
        {
          measure: 'SER-Only Pre vs. Post-2017 No-Right Exits',
          comparison: '4/26 (15.4%) through 2017 vs. 13/114 (11.4%) from 2018 onward',
          figure: 'Flat (-4.0 pp)',
        },
        {
          measure: 'ERP Pre vs. Post-2017 Not-Essential Exits',
          comparison: '182/632 (28.8%) through 2017 vs. 72/196 (36.7%) post-2017',
          figure: 'Up (+7.9 pp)',
        },
      ],
    },
    closingSections: [
      {
        heading: 'Why Tier A Proves Threshold Avoidance Is Not Just Post-Hoc Labelling',
        paragraphs: [
          'Across the entire 1,531-observation corpus, 52.6% of all State or opponent victories (370 of 704) pass through a threshold exit, and deduplicating the 22 overlapping Supreme Court UAPA rulings leaves that share unchanged at 52.7%. Even inside Tier A alone, where threshold gates are legally separate from the final remedy, hitting a doorway exit raises the probability of a State or opponent victory by 58.1 percentage points after accounting for domain differences and multi-claim clustering (85.0% vs. 21.9% in socio-economic right-reframing, and 90.2% vs. 32.6% in religious essentiality).',
          'To test whether judges merely decide who should win first and then invent a threshold label, we leveraged an exogenous textual predictor inside the religious-freedom corpus: whether the quoted religious scripture itself frames a practice as a binding obligation rather than optional or unstated. Because that scriptural text exists before the judge rules, it cannot be manufactured after the fact. Among 355 claims where courts decided essentiality, non-obligatory scriptural framing triggered a 52.2 percentage-point jump in "not essential" rejections (78.8% vs. 26.5%), which translated directly into a 46.4 percentage-point jump in claimant losses.',
          'An out-of-sample replication check on 176 non-overlapping Supreme Court cases from the Executive Court dataset confirmed the same architecture: deferential threshold reasoning accompanied a pro-State victory 85.0% of the time (17 of 20) compared with 20.5% (32 of 156) without it, accounting for 34.7% of all State victories in that independent docket.',
        ],
      },
      {
        heading: 'Proportionality Settled Alongside Threshold Avoidance, Not Over It',
        paragraphs: [
          'Constitutional scholars hoped that adopting a structured four-step proportionality test in Puttaswamy (August 2017) would draw courts away from doorway dismissals toward evidence-based merits review. The longitudinal evidence shows no such retreat. In socio-economic cases, explicit right-reframing stayed flat before and after 2017 (15.4% vs. 11.4%), and broad threshold exits including unstated review standards remained entrenched (42.3% vs. 35.1%). In religious-freedom claims, "not essential" rejections actually ticked upward from 28.8% to 36.7% after 2017 (and from 69.2% to 78.3% among decided claims), though accounting for clustering by judgment makes that upward shift modest rather than a sharp break.',
          'Meanwhile, every single decision in the UAPA bail and Supreme Court Core-Periphery corpora was decided after Puttaswamy, yet 71.6% of Section 43D(5) bail denials and 92.2% of Supreme Court periphery State victories still route around merits balancing through threshold exits. Proportionality only binds a bench that actually walks through Stage 1.',
          'Three honest limits bound this synthesis. First, Tier B remains descriptive channel accounting rather than causal proof because strict Watali and deferential scrutiny are near-definitionally tied to State wins. Second, the pooled 52.6% figure is a corpus-weighted average across four independently sampled verified studies, not a random sample of every constitutional petition filed in India. Third, only 26 of the 140 socio-economic cases predate 2018, limiting precision on small pre-2017 shifts. Even so, the reform lesson is unmistakable: perfecting Stage 2 balancing tests will miss more than half of State victories unless Indian courts narrow their Stage 1 doorways.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Noel Harper v. Union of India',
        courtAndYear: 'Supreme Court of India, 2022 / 2023',
        whatHappened:
          'A textbook Tier A right-reframing exit: upholding sweeping Foreign Contribution (Regulation) Act restrictions, the Supreme Court declared at the doorway that there is no fundamental right to receive foreign contributions, insulating executive restrictions from searching proportionality review.',
      },
      {
        caseName: 'National Investigation Agency v. Zahoor Ahmad Shah Watali',
        courtAndYear: 'Supreme Court of India, 2019',
        whatHappened:
          'The anchor of Tier B bail avoidance: by instructing courts to accept the prosecution\'s chargesheet materials at face value under Section 43D(5) of UAPA without testing admissibility or probative weight, strict Watali review accounted for 71.6% of all Section 43D(5) bail denials in the post-2019 docket.',
      },
      {
        caseName: 'Commissioner, HRE, Madras v. Sri Lakshmindra Thirtha Swamiar of Sri Shirur Mutt',
        courtAndYear: 'Supreme Court of India, 1954',
        whatHappened:
          'The doctrinal origin of the Essential Religious Practices doorway under Articles 25 and 26. Over seven decades of follow-on litigation across 828 claims, labelling a practice "not essential" accounted for 97.0% of claimant losses whenever courts decided essentiality.',
      },
    ],
  },

  'judge-profiling': {
    slug: 'judge-profiling',
    leadSummary:
      'Because the Chief Justice of India exercises unilateral "Master of the Roster" power to compose five-judge Constitution Benches, critics widely suspect that executive-friendly judges are rewarded with extra seats. Linking 6,157 Supreme Court judgments across 80 judges (2019 to 2026) and simulating 2,000 tenure-weighted random lotteries splits that conventional wisdom down the middle: seat allocation is wildly concentrated, yet executive deference has virtually zero correlation with extra seats. Instead, sitting alongside the Chief Justice in Courtroom 1 drives who gets picked.',
    scopeLine:
      '80 Supreme Court judges, 6,157 reported rulings, 63 Constitution Benches (338 judge-seats), and 438 deduplicated coded rights cases (2019 to 2026).',
    openingSections: [
      {
        heading: 'The Master of the Roster Suspicion',
        paragraphs: [
          'Under Indian constitutional practice, the Chief Justice of India acts as sole Master of the Roster, deciding which judges sit on which benches. That uncodified discretion carries its greatest weight when the Court convenes a five-judge or larger Constitution Bench under Article 145(3) to settle major questions of federalism, electoral integrity, constitutional interpretation, or executive power. Because the Court publishes no written rotation rules, scholars and lawyers have repeatedly voiced a sharp institutional concern: that benches are selectively packed with executive-friendly judges while more independent colleagues are left on routine two-judge division benches.',
          'That suspicion actually bundles two separate empirical questions. First, is Constitution Bench seat allocation truly concentrated in a small circle of judges far beyond what differences in tenure and ordinary workload would produce by chance? Second, if seat allocation is heavily lopsided, are the judges receiving large seat surpluses disproportionately deferential to the government on politically sensitive dockets?',
          'Answering both questions fairly requires moving past cherry-picked examples of individual benches and linking the complete Supreme Court roster to each judge\'s actual voting record across executive-power and personal-liberty dockets.',
        ],
      },
      {
        heading: 'Zero-Alias Data Linkage and 2,000 Random Roster Lotteries',
        paragraphs: [
          'We linked four verified local Supreme Court datasets covering January 2019 through November 2026: the full census of 6,157 reported Supreme Court judgments (containing 63 Constitution Benches and 338 total judge-seats), 325 Core-Periphery coded judgments, 164 Executive Court judgments decided in 2019 to 2026, and 22 Supreme Court UAPA bail rulings. Strict name normalization unified eight verified initial-to-full-name aliases (such as B.R. Gavai and P.S. Narasimha), fixed one reporting typo, and removed one retired-judge header artifact, leaving zero unmatched aliases across exactly 80 sitting judges. Across 51 judgments appearing in both Core-Periphery and Executive Court, the two independent coding teams agreed on pro-State outcomes in 49 of 51 cases (96.1%). Deduplicating overlaps yielded 438 unique coded cases (167 Executive/Periphery and 271 Core/Ordinary), with 51 judges (8 Chief Justices and 43 non-Chief Justices) casting at least three Executive/Periphery votes.',
          'Raw seat totals can mislead because judges serve for different spans and during different Chief Justice eras: 40 of the 63 Constitution Benches (63.5%) occurred during CJI D.Y. Chandrachud\'s two-year tenure (2022 to 2024), while only one occurred under CJI N.V. Ramana and one under CJI Sanjiv Khanna. We therefore built a fair benchmark by simulating 2,000 date-stratified, tenure-weighted random lotteries. For each of the 63 Constitution Benches, the simulation identified every judge active on that exact date and drew the bench size without replacement, weighted by each judge\'s share of reported judgments that year.',
          'Subtracting a judge\'s expected lottery seats from their actual seats yields each judge\'s Excess Constitution Bench Seats. We then compared excess seats against every judge\'s Executive/Periphery Deference Index (averaging pro-State voting rate and deferential-reasoning rate), as well as pro-State voting alone, deferential reasoning alone, Core-Periphery voting gaps, and author-only opinions, testing every relationship against 10,000 random shuffles.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Courtroom 1 Co-Sitting Rate With the Sitting CJI vs. Bench Surpluses & Deference',
      maxScale: 50,
      bars: [
        {
          label: 'Justice Manoj Misra (+11.76 excess seats)',
          sublabel: '21 actual vs. 9.2 expected | 69% deference index',
          value: 45.6,
          displayValue: '45.6% w/ CJI',
          tone: 'slate',
        },
        {
          label: 'Justice J.B. Pardiwala (+3.32 excess seats)',
          sublabel: '17 actual vs. 13.7 expected | 58% deference index',
          value: 29.7,
          displayValue: '29.7% w/ CJI',
          tone: 'slate',
        },
        {
          label: 'Justice S. Ravindra Bhat (+2.60 excess seats)',
          sublabel: '10 actual vs. 7.4 expected | 0% deference index',
          value: 10.6,
          displayValue: '10.6% w/ CJI',
          tone: 'ink',
        },
        {
          label: 'Justice Bela M. Trivedi (-4.75 excess seats)',
          sublabel: '2 actual vs. 6.8 expected | 90% deference index',
          value: 7.7,
          displayValue: '7.7% w/ CJI',
          tone: 'vermilion',
        },
        {
          label: 'Justice Dinesh Maheshwari (-3.88 excess seats)',
          sublabel: '1 actual vs. 4.9 expected | 100% deference index',
          value: 0.4,
          displayValue: '0.4% w/ CJI',
          tone: 'vermilion',
        },
        {
          label: 'Justice Sanjay Karol (-5.64 excess seats)',
          sublabel: '0 actual vs. 5.6 expected | 58% deference index',
          value: 0.0,
          displayValue: '0.0% w/ CJI',
          tone: 'stone',
        },
      ],
    },
    findingsTable: {
      title: 'Roster Concentration, Deference Nulls, and Courtroom 1 Proximity (2019 to 2026)',
      columns: ['Empirical Test', 'Observed vs. Baseline', 'Result'],
      rows: [
        {
          measure: 'Seat Concentration (All 80 Judges)',
          comparison: 'Observed variance 35.47 vs. 17.41 across 2,000 random lotteries',
          figure: '2.04x lottery',
          highlight: true,
        },
        {
          measure: 'Seat Concentration (72 Non-Chief Justices)',
          comparison: 'Observed variance 22.62 vs. 14.12; exceeded all 2,000 draws',
          figure: '1.60x lottery',
          highlight: true,
        },
        {
          measure: 'Chief Justice Seat Premium (8 CJIs)',
          comparison: '10.75 actual vs. 6.73 expected (+32.17 combined excess seats)',
          figure: '+4.02 seats/CJI',
        },
        {
          measure: 'Deference Index vs. Excess Seats (51 Judges)',
          comparison: 'Nearly zero linear or rank correlation across 10,000 shuffles',
          figure: 'No link (-0.02)',
          highlight: true,
        },
        {
          measure: 'Deference Index vs. Excess Seats (43 Non-CJIs)',
          comparison: 'Slightly negative point estimate; holds across 11 alternative checks',
          figure: 'No link (-0.11)',
        },
        {
          measure: 'Pre-Chandrachud vs. Chandrachud Era',
          comparison: '2019 to 2022 (27 judges) and 2022 to 2024 (39 judges) both flat',
          figure: 'No link in either',
        },
        {
          measure: 'Regular CJI Co-Sitting vs. Excess Seats',
          comparison: 'Strong positive link across 43 profiled and 60 active non-CJIs',
          figure: 'Strong (+0.42)',
          highlight: true,
        },
      ],
    },
    closingSections: [
      {
        heading: 'Extreme Concentration Without an Ideological Reward',
        paragraphs: [
          'The 2,000 simulated lotteries confirm the structural half of the Master of the Roster critique beyond doubt. In every single simulation out of 2,000, a fair tenure-weighted lottery produced far more even Constitution Bench allocation than the real Supreme Court. Observed seat variance across all 80 judges (35.47) was more than double the lottery average (17.41), and seat inequality remained far above every random draw even after removing all eight Chief Justices (who naturally average 4.02 excess seats apiece by office). Among non-Chief Justices, Justice Manoj Misra sat on 21 Constitution Benches against 9.24 expected (+11.76), Justice Hrishikesh Roy sat on 17 against 6.61 expected (+10.39), and Justice Vineet Saran sat on 11 against 2.43 expected (+8.57), while equally active colleagues such as Justices C.T. Ravikumar (-6.36), Vikram Nath (-5.74), Sanjay Karol (0 seats vs. 5.64 expected), and Dipankar Datta (1 vs. 6.02 expected) were largely bypassed.',
          'Yet the ideological reward hypothesis fails every single test. Across all 51 profiled judges, the correlation between a judge\'s Executive/Periphery Deference Index and excess Constitution Bench seats is virtually zero (slightly negative at -0.02, and -0.11 among the 43 non-Chief Justices). Looking at individual judges explains why all four quadrants cancel out: some of the Court\'s most pro-State judges on executive dockets received deep seat deficits (Justice Bela M. Trivedi at 90% deference and -4.75 excess seats; Justice Dinesh Maheshwari at 100% deference and -3.88 excess seats), while several low-deference, liberty-leaning judges received large surpluses (Justice Hrishikesh Roy at 12% deference and +10.39 excess seats; Justice Aniruddha Bose at 33% deference and +4.56 excess seats; Justice S. Ravindra Bhat at 0% deference and +2.60 excess seats).',
          'This null result is unusually durable. Testing pro-State voting alone, deferential reasoning alone, Core-Periphery gaps, author-only opinions, raising the vote threshold to 5+ cases (33 judges) or lowering it to 1+ case (65 judges), restricting to the 2020 to 2024 window, using an unweighted uniform lottery, or splitting the Chandrachud era from the pre-Chandrachud eras of CJIs Gogoi, Bobde, Ramana, and Lalit all yield the exact same flat line.',
        ],
      },
      {
        heading: 'The Courtroom 1 Network and Honest Limits',
        paragraphs: [
          'If executive deference does not explain who receives excess Constitution Bench seats, what does? The data point to a far more mundane institutional mechanism: regular-bench proximity to the sitting Chief Justice. Measuring the percentage of each non-CJI judge\'s ordinary two- and three-judge judgments decided alongside the sitting Chief Justice reveals a strong positive relationship with excess Constitution Bench seats across both the 43 profiled non-CJIs and all 60 active non-CJIs. Heavy regular Courtroom 1 benchmates such as Justice Manoj Misra (45.6% CJI co-sitting, +11.76 excess seats) and Justice J.B. Pardiwala (29.7% co-sitting, +3.32 excess seats) during CJI Chandrachud\'s 40-bench surge anchor this administrative network.',
          'Three caveats keep this finding in proper perspective. First, the Supreme Court itself only had 51 profiled judges over this eight-year span; while our data cleanly rule out a large ideological-packing effect, a small hidden correlation cannot be ruled out with certainty. Second, 40 of the 63 Constitution Benches occurred during CJI Chandrachud\'s tenure, leaving smaller bench counts to test earlier CJIs individually. Third, our deference index measures votes in 167 reported Executive/Periphery judgments; it cannot measure unpublished oral hearings, listing delays, or the strategic non-listing of sensitive cases, which are separate and potent tools of Master of the Roster power.',
          'Even with those limits, the institutional takeaway is clear. Bench concentration at the Supreme Court looks less like an ideological reward for pro-government voting than an opaque administrative circle built around Courtroom 1. Replacing ad hoc selection with transparent, rule-based Constitution Bench rotation would address the real legitimacy problem: structural opacity itself.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Justices Manoj Misra & J.B. Pardiwala (Courtroom 1 Benchmates)',
        courtAndYear: 'Supreme Court of India, 2019 to 2026',
        whatHappened:
          'Regular co-sitting with the sitting Chief Justice on ordinary division benches strongly tracked Constitution Bench surpluses: Justice Misra sat alongside the CJI on 45.6% of his regular judgments and received 21 Constitution Bench seats (+11.76 above lottery), while Justice Pardiwala sat with the CJI on 29.7% and received 17 seats (+3.32 above lottery).',
      },
      {
        caseName: 'Justices Bela M. Trivedi & Dinesh Maheshwari (High Deference, Low Selection)',
        courtAndYear: 'Supreme Court of India, 2019 to 2026',
        whatHappened:
          'Directly contradicting the ideological-reward theory, two of the highest-deference judges in the Executive/Periphery docket were bypassed for Constitution Benches: Justice Trivedi (90% deference across 10 executive cases) sat on just 2 benches (-4.75 below lottery), and Justice Maheshwari (100% deference across 3 cases) sat on just 1 (-3.88 below lottery).',
      },
      {
        caseName: 'Justices Hrishikesh Roy & Aniruddha Bose (Low Deference, High Selection)',
        courtAndYear: 'Supreme Court of India, 2019 to 2026',
        whatHappened:
          'At the opposite corner of the chart, two liberty-leaning judges received large Constitution Bench surpluses: Justice Roy (12% deference across 8 executive cases) sat on 17 benches (+10.39 above lottery), and Justice Bose (33% deference across 9 cases) sat on 10 benches (+4.56 above lottery).',
      },
    ],
  },

  'puttaswamy-paradox': {
    slug: 'puttaswamy-paradox',
    leadSummary:
      'When a nine-judge bench recognized privacy as a fundamental right in K.S. Puttaswamy (August 2017) and endorsed a four-step proportionality test, scholars hoped it would displace executive deference across Indian public law. Auditing 937 harmonized constitutional records (875 unique judgments) with 100% full-text coverage reveals a sharp paradox: citations surged 17-fold across every domain, yet outside speech, privacy, and gender autonomy, four out of five citing rulings never even mention least restrictive means, and citizen wins drop to 12.2%.',
    scopeLine:
      '937 domain-coded judgment records (875 unique Supreme Court and High Court decisions) with 100% full-text four-prong proportionality scans.',
    openingSections: [
      {
        heading: 'The Promise of Proportionality Beyond Privacy',
        paragraphs: [
          'In August 2017, nine judges of the Supreme Court in Justice K.S. Puttaswamy (Retd.) v. Union of India anchored fundamental rights review in a four-stage proportionality test built on Modern Dental College (2016): any restriction on a right must pursue a legitimate state aim, bear a rational connection to that aim, use the least restrictive means available, and maintain a fair balance between the right and the public interest. Alongside proportionality, the judgment placed individual dignity and personal autonomy at the center of Part III of the Constitution.',
          'Constitutional commentators hoped Puttaswamy would remake Indian public law far beyond informational privacy. Many expected proportionality to replace bare deference in socio-economic and welfare disputes, personal autonomy to loosen the rigid Essential Religious Practices test under Articles 25 and 26, and structured review to discipline national-security and executive-prerogative orders. Soon, however, close readers noticed an unsettling habit: outside speech and privacy, benches quoted Puttaswamy at length, recited the four stages, and then upheld government action on unverified assertions anyway.',
          'Individual landmark rulings like Anuradha Bhasin or Noel Harper show how proportionality can stall in a single case, but they cannot tell us whether non-core failure is an occasional lapse or a systematic cross-domain divide. Testing that question requires pooling verified datasets across both the speech-and-privacy core and the rest of Indian constitutional law.',
        ],
      },
      {
        heading: 'Pooling 937 Records and Auditing Every Proportionality Prong',
        paragraphs: [
          'We harmonized four verified local Indian constitutional datasets whose complete plain text was available for 100% of judgments: 189 Indian socio-economic and speech/privacy decisions (2006 to 2026); 196 Essential Religious Practices judgments covering 828 practice claims (1954 to 2026); 325 Supreme Court Core-Periphery rulings (2019 to 2026); and 227 Supreme Court Executive Court rulings (2014 to 2026). After linking 59 cross-corpus overlaps under canonical judgment cluster IDs, the pooled archive spans 875 unique decisions, including 607 unique constitutional-domain rulings (81 in the speech, privacy, and gender core, and 526 across socio-economic rights, religious freedom, periphery, and executive prerogative) alongside 268 ordinary civil and criminal docket controls.',
          'To measure judicial practice without subjective guesswork, we ran deterministic full-text scans across every single judgment for citations to Puttaswamy and Modern Dental, explicit proportionality vocabulary, and each of the four proportionality prongs: legitimate aim (Prong 1), suitability or rational nexus (Prong 2), necessity or least restrictive means (Prong 3), and strict balancing (Prong 4). Because a judge can quote a prong verbatim from precedent without actually forcing the State to prove it, this full-text scan serves as a generous upper bound on genuine proportionality review.',
          'Across the harmonized records, we tracked both direct citizen victories and each corpus\'s highest scrutiny tier, running both head-to-head domain comparisons and judgment-clustered models that hold domain baselines constant so overlapping Supreme Court cases are never double-counted.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Four-Prong Proportionality Audit Across 83 Citing Rulings (Core vs. Non-Core)',
      maxScale: 100,
      bars: [
        {
          label: 'Core: Prong 1 (Legitimate State Aim)',
          sublabel: '30 of 38 speech, privacy & gender rulings',
          value: 78.9,
          displayValue: '78.9%',
          tone: 'slate',
        },
        {
          label: 'Non-Core: Prong 1 (Legitimate State Aim)',
          sublabel: '16 of 45 SER, ERP & executive-power rulings',
          value: 35.6,
          displayValue: '35.6%',
          tone: 'vermilion',
        },
        {
          label: 'Core: Prong 3 (Least Restrictive Means)',
          sublabel: '13 of 38 core rulings tested less intrusive options',
          value: 34.2,
          displayValue: '34.2%',
          tone: 'slate',
        },
        {
          label: 'Non-Core: Prong 3 (Least Restrictive Means)',
          sublabel: '9 of 45 non-core rulings (80.0% omit LRM entirely)',
          value: 20.0,
          displayValue: '20.0%',
          tone: 'vermilion',
        },
        {
          label: 'Core: All Four Prongs Engaged',
          sublabel: '11 of 38 core rulings (average 2.21 prongs)',
          value: 28.9,
          displayValue: '28.9%',
          tone: 'ink',
        },
        {
          label: 'Non-Core: All Four Prongs Engaged',
          sublabel: 'Only 2 of 45 non-core rulings (average 1.20 prongs)',
          value: 4.4,
          displayValue: '4.4%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'The Puttaswamy Paradox Across Citations, Outcomes, and Prong Depth',
      columns: ['Dimension Audited', 'Observed Counts and Comparison', 'Result'],
      rows: [
        {
          measure: 'Post-2017 Puttaswamy Citation Surge',
          comparison: '2/204 (1.0%) pre-Aug 2017 vs. 61/355 (17.2%) post-Aug 2017',
          figure: '17x jump',
          highlight: true,
        },
        {
          measure: 'Post-2017 Autonomy Framing in ERP Claims',
          comparison: '21/626 (3.4%) pre-2017 vs. 31/202 (15.3%) post-2017',
          figure: 'Nearly 5x jump',
        },
        {
          measure: 'Citizen Wins When Proportionality Mentioned',
          comparison: 'Core 22/51 (43.1%) vs. Non-Core 6/49 (12.2%)',
          figure: '+30.9 pp core',
          highlight: true,
        },
        {
          measure: 'SER Head-to-Head: Recital vs. Strict Proof',
          comparison: '80.0% (16/20) recite proportionality; only 5.0% (1/20) demand proof',
          figure: '5.0% vs. 33.3% core',
          highlight: true,
        },
        {
          measure: 'ERP Post-2017 Autonomy Claims Diverted',
          comparison: '29 of 31 (93.5%) diverted to non-constitutional grounds; 0/37 citing held essential',
          figure: '22.6% protected',
        },
        {
          measure: 'Executive Prerogative Citing Puttaswamy',
          comparison: '5 of 11 (45.5%) still used deferential reasoning vs. 0/6 ordinary',
          figure: '45.5% deferential',
        },
        {
          measure: 'Four-Prong Completion (83 Citing Rulings)',
          comparison: 'Core 11/38 (28.9%, mean 2.21) vs. Non-Core 2/45 (4.4%, mean 1.20)',
          figure: '80% omit LRM',
          highlight: true,
        },
      ],
    },
    closingSections: [
      {
        heading: 'Adopted Everywhere, Enforced Only in the Core',
        paragraphs: [
          'The first surprise is that non-core benches did not ignore Puttaswamy; they adopted its vocabulary rapidly across every area of constitutional law. In the longitudinal panel, Puttaswamy citations jumped more than seventeen-fold after 24 August 2017 (from 1.0% to 17.2%), reaching 17.2% in socio-economic and funding cases, 19.4% in religious-freedom judgments, and 15.7% in executive-prerogative disputes, while autonomy framing in religious-practice claims rose nearly fivefold from 3.4% to 15.3%.',
          'Yet outside speech, privacy, and gender autonomy, invoking Puttaswamy or proportionality fails to produce stricter review or citizen wins. Across unique constitutional rulings invoking proportionality language, citizens win 43.1% of core cases compared with just 12.2% of non-core cases, a 30.9 percentage-point gap. The cleanest controlled comparison sits inside the socio-economic corpus, where the exact same coding rubric applies to both groups: non-core welfare benches citing Puttaswamy or Modern Dental recite structured proportionality almost as often as speech and privacy benches (80.0% vs. 90.0%), yet strict evidentiary scrutiny collapses from 33.3% (10 of 30) to 5.0% (1 of 20), and direct citizen wins drop from 36.7% to 10.0%.',
          'The same dilution appears in religion and executive power. In the 12 post-2017 religious-freedom judgments citing Puttaswamy (37 claims), zero claims were held essential, and 93.5% of post-2017 autonomy-framed claims were diverted onto statutory or administrative grounds without constitutional protection. In executive-prerogative disputes, 45.5% of Puttaswamy-citing rulings still relied on deferential reasoning, nearly double the rate in non-citing prerogative cases (25.4%).',
        ],
      },
      {
        heading: 'Proportionality in Name Only, Case Selection, and Caveats',
        paragraphs: [
          'The deterministic four-prong scan across all 83 unique citing judgments explains how this paradox works on the page. Core rulings engage an average of 2.21 prongs and work through all four stages in 28.9% (11 of 38) of cases. Non-core rulings average barely one prong (1.20) and reach all four stages in just 4.4% (2 of 45) of cases, dropping to 0.0% (0 of 15) in religious-freedom citations. Most tellingly, 80.0% of non-core citations never even mention the third prong (necessity or least restrictive means), the exact step that forces the State to show why a less intrusive policy could not work.',
          'Honest reporting also requires flagging a selection effect. Even inside the Supreme Court\'s speech, privacy, and gender core, rulings citing Puttaswamy have lower raw win rates than routine non-citing cases (50.0% vs. 87.5%), because routine defamation quashings do not need Puttaswamy whereas litigants invoke it in uphill, high-stakes battles like the Aadhaar review, legislative privilege against Facebook, and marriage equality. Comparing core against non-core within the pool of citing cases, however, neutralizes that selection pressure and confirms a sharp divergence: citing Puttaswamy cuts strict-scrutiny odds by more than two-thirds outside the core while keeping strict scrutiny intact inside it.',
          'Four caveats frame these findings: case selection into harder disputes, combining four corpora with domain-specific scrutiny scales (mitigated by domain-level controls and head-to-head checks), modest counts inside individual citing cells (38 core and 45 non-core unique rulings), and the fact that full-text prong detection captures vocabulary rather than analytical rigor. Indeed, merely quoting least-restrictive-means language without demanding proof did not lift citizen win rates at all (27.3% vs. 29.5%). Vocabulary alone cannot build a culture of justification without narrow doorway gates and real evidentiary demands on the State.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Madhyamam Broadcasting Ltd. v. Union of India',
        courtAndYear: 'Supreme Court of India, 2023',
        whatHappened:
          'Showing how Puttaswamy works inside the speech and privacy core, the Supreme Court struck down the revocation of a news channel\'s broadcast license, rejected the government\'s sealed-cover national-security claim, and demanded proof that less restrictive disclosures were impossible.',
      },
      {
        caseName: 'Delhi Rozi-Roti Adhikar Abhiyan v. Union of India',
        courtAndYear: 'Delhi High Court, 2022',
        whatHappened:
          'Illustrating non-core dilution in socio-economic rights, the bench cited Puttaswamy in a challenge to Aadhaar-linked food-ration exclusions yet accepted the government\'s administrative assertions with zero evidentiary scrutiny and ruled for the State.',
      },
      {
        caseName: 'Anuradha Bhasin v. Union of India',
        courtAndYear: 'Supreme Court of India, 2020',
        whatHappened:
          'Even when an executive-prerogative opinion gives a textbook recitation of all four Puttaswamy prongs, as the Supreme Court did while reviewing the Jammu & Kashmir internet shutdown, it can still stop short of invalidating the orders and remit them to an executive review committee.',
      },
    ],
  },

  'scholarship-audit': {
    slug: 'scholarship-audit',
    leadSummary:
      'For forty years, critics have debated whether Indian legal scholarship suffers from descriptive recap, an outward-facing "Western Gaze," and an empirical methods gap, yet those claims rested on anecdotes rather than data. Auditing 159,092 legal documents and 91,152 footnotes across 162 Indian, US, and UK repositories reveals a sharply split ecosystem: Indian high-signal legal blogs match US and UK constitutional blogs in originality, while Indian academic journals trail sharply on quantitative methods, footnote depth, and a 5.59x post-ChatGPT surge in synthetic prose.',
    scopeLine:
      '159,092 legal articles (2.91 billion characters), 91,152 footnotes from 950 PDFs, 162 repositories across 14 tiers (1948 to 2026), with three adversarial audits.',
    openingSections: [
      {
        heading: 'From Anecdotal Critique to a 159,092-Document Audit',
        paragraphs: [
          'Across four decades, leading observers of Indian legal academia have diagnosed persistent structural weaknesses: an over-reliance on case summaries rather than original arguments, a scarcity of quantitative empirical research, an implicit "Western Gaze" that explains domestic courts as if addressing a foreign reader, and a one-way citation mirror in which Indian journals cite US and UK authorities heavily while receiving almost no reciprocal attention. Since November 2022, a new worry has joined that list: that generative AI has flooded fast-track open-access Indian journals with synthetic filler.',
          'Until now, almost none of these claims had been measured across the entire spectrum of Indian legal writing. Small samples of a few print journals miss the vibrant digital ecosystem that actually drives daily Indian legal debate: independent constitutional and corporate blogs, 46 National Law University student blogs, legal policy think tanks, law-firm research portals, fast-track open-access journals, and mass explainer sites.',
          'This study assembled 159,092 open-access documents across 162 repositories spanning 14 institutional tiers from 1948 to 2026, pairing 106,776 Indian legal documents against 52,316 US and UK/comparative control documents (eight top US flagship law reviews, five US constitutional blogs, and four UK/comparative constitutional blogs). Every single file was harvested strictly from open public web archives and open-access PDFs without bypassing any paywall or access gate.',
        ],
      },
      {
        heading: 'P0 Data Hygiene and Three Adversarial Audits',
        paragraphs: [
          'Large web-and-PDF corpora hide silent distortions that can manufacture false headlines. Before finalizing any figure, we subjected every pillar to three independent adversarial audits checking database parity, PDF hygiene, date integrity, regex accuracy (215 manually coded matches), and blind re-grading. That audit led us to split 2,748 medical ethics articles out of the pure-law flagship tier, purge 339 non-scholarship files (administrative circulars, library brochures, mislinked mega-PDFs, and 290 same-repository WordPress/CMS duplicate uploads), quarantine 40 garbled-font PDFs, tag 297 consolidated full-issue PDFs so single-article metrics stay clean, and exclude 10,106 bulk-stamped or undated rows from time-series tests.',
          'Just as important, metrics that broke under adversarial stress-testing were openly retracted rather than quietly hidden. An early 12.9% "recycled papers" figure was permanently retracted after auditing proved it was a 100% artifact of same-repository CMS duplicate uploads in flagship journals (and 98.7% in fast-track journals). Quantitative "self-exoticization glossing" multipliers were dropped after manual verification found 58% false positives from statutory names and currency drafting like crore and lakh. And an early passive-voice agency gap disappeared for flagship reviews once third-person Indian academic phrasing ("the author submits") was added alongside American first-person phrasing ("I argue").',
          'To measure substantive quality beyond word counts, we ran a two-model blind evaluation across 270 repository-stratified single articles (30 per tier across 9 tiers, including same-genre US and UK blog controls) with cover-page boilerplate stripped and non-research pieces like editorials excluded. Both models agreed closely on originality, descriptive recap share, and introductory explainer tax, and an independent blind third-model re-grading confirmed that the ensemble averages were conservative rather than harsh on Indian venues.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Blind Originality, 19x Citation Asymmetry & Topic Blind Spots',
      maxScale: 100,
      bars: [
        {
          label: 'US Flagship Law Reviews: Originality',
          sublabel: '3.58 out of 5.0 (71.6% of max) | 49.5% descriptive recap',
          value: 71.6,
          displayValue: '3.58 / 5',
          tone: 'slate',
        },
        {
          label: 'US Constitutional Blogs: Originality',
          sublabel: '2.83 out of 5.0 (56.6% of max) | 57.1% recap',
          value: 56.6,
          displayValue: '2.83 / 5',
          tone: 'slate',
        },
        {
          label: 'India High-Signal Blogs: Originality (Parity)',
          sublabel: '2.60 out of 5.0 (52.0% of max) | matches US & UK blogs',
          value: 52.0,
          displayValue: '2.60 / 5',
          tone: 'ink',
        },
        {
          label: 'India Fast-Track Journals: Originality',
          sublabel: '1.90 out of 5.0 (38.0% of max) | 77.5% descriptive recap',
          value: 38.0,
          displayValue: '1.90 / 5',
          tone: 'vermilion',
        },
        {
          label: 'Indian Flagships Citing Foreign Courts (FNs)',
          sublabel: '32.3% of flagship articles cite foreign courts (19x US rate)',
          value: 32.3,
          displayValue: '32.3% (19x)',
          tone: 'vermilion',
        },
        {
          label: 'US Law Reviews Citing Indian Courts (FNs)',
          sublabel: 'Only 1.67% of US articles (6 of 64,955 footnotes)',
          value: 1.7,
          displayValue: '1.7%',
          tone: 'stone',
        },
        {
          label: 'US Topic Share: Civil Rights & Statutory Lit.',
          sublabel: '36.5% in US reviews vs. 1.9% across Indian tiers (0.05x)',
          value: 36.5,
          displayValue: '36.5%',
          tone: 'slate',
        },
        {
          label: 'India Topic Share: Civil Rights & Statutory Lit.',
          sublabel: 'Acute blind spot while IBC (4.2x) & Writs (3.0x) surge',
          value: 1.9,
          displayValue: '1.9% (0.05x)',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'Six Verified Findings Across 159,092 Legal Articles and 91,152 Footnotes',
      columns: ['Empirical Pillar', 'Cross-Tier Comparison', 'Verified Gap'],
      rows: [
        {
          measure: 'Western Gaze (Single-Article 2020 to 2026)',
          comparison: 'India flagship 24.1% & fast-track 29.2% vs. US reviews 6.6%',
          figure: '3.7x to 4.4x',
          highlight: true,
        },
        {
          measure: 'Post-ChatGPT AI Surge (Same-Repo 2021 to 2025)',
          comparison: 'India fast-track 5.59x, flagship 3.32x vs. US reviews 1.02x',
          figure: '5.59x vs. 1.02x',
          highlight: true,
        },
        {
          measure: 'Same-Genre Blog Parity (Blind 270-Article Audit)',
          comparison: 'India high-signal blogs (2.60/5) vs. US (2.83) & UK (2.78) blogs',
          figure: 'Full parity',
          highlight: true,
        },
        {
          measure: 'Quantitative Empirical Methods (Single Articles)',
          comparison: 'US reviews 3.48% (132/3,798) vs. generalist NLU flagships 0.17% (1/579)',
          figure: '20x deficit',
          highlight: true,
        },
        {
          measure: 'Footnote Depth Chasm (950 PDFs, 91,152 FNs)',
          comparison: 'Median 194.5 FNs/article in US vs. 46.0 Indian flagship & 13.0 fast-track',
          figure: '4.2x to 15x',
        },
        {
          measure: 'One-Way Judicial Mirror in Footnotes',
          comparison: '32.3% Indian flagships cite foreign courts vs. 1.67% US citing India',
          figure: '19.3x asymmetry',
          highlight: true,
        },
        {
          measure: 'Topic Over-Indexing vs. Blind Spots (8,890 Docs)',
          comparison: 'India over-indexes IBC (4.17x) & Writs (3.04x); Civil Rights/Statutory 0.05x',
          figure: '4.17x vs. 0.05x',
        },
      ],
    },
    closingSections: [
      {
        heading: 'The Great Bifurcation: Why Indian Blogs Match the West While Journals Lag',
        paragraphs: [
          'The most striking finding of the 270-article blind evaluation is that Indian legal scholarship is split cleanly along an institutional line. When Indian blogs are judged fairly against same-genre US and UK constitutional blogs rather than 100,000-character American law reviews, India\'s high-signal legal blogs (2.60/5 originality, 64.7% recap) achieve full parity with US blogs (2.83/5, 57.1%) and UK/comparative blogs (2.78/5, 61.3%), and NLU student blogs match them on originality (2.58/5) and recap (64.8%). Active litigators and junior scholars debating live rulings in public give Indian blogs genuine analytical vitality.',
          'Formal Indian academic journals tell a different story. Every journal tier trails US flagship law reviews (3.58/5 originality, 49.5% recap), sliding from Indian flagship NLU reviews (2.73/5) and private university journals (2.50/5) down to fast-track open-access journals (1.90/5, 77.5% recap) and explainer portals (1.28/5, 88.9% recap). The empirical methods gap is even sharper: on clean single articles requiring at least three core quantitative indicators, US law reviews reach 3.48% (132 of 3,798), whereas five generalist NLU flagship reviews produced just 1 quantitative article out of 579 (0.17%), a 20-fold deficit. Nearly all Indian flagship quantitative work came from a single specialist Law & Economics journal (GNLU\'s GJLE at 8.88%).',
          'Meanwhile, tracking the exact same repositories before and after ChatGPT (2021 to 2022 versus 2024 to 2025) proves that the post-2022 AI wave is not an artifact of new journals entering the archive. Inside identical venues, AI-associated phrasing surged 5.59x in fast-track journals (including 10.85x in Burnished Law and 5.83x in IJLSI), 3.81x in private university blogs, 3.40x in law-firm blogs, and 3.32x even in flagship NLU journals, while US flagship law reviews (1.02x) and US constitutional blogs (1.18x) stayed flat. Forensic checks of fast-track PDFs even uncovered literal prompt-leakage tags left inside published papers.',
        ],
      },
      {
        heading: 'Western Gaze, One-Way Mirrors, Topic Blind Spots, and Honest Limits',
        paragraphs: [
          'Three structural asymmetries complete the map. First, holding single articles and reliable 2020 to 2026 dates constant, Indian flagship journals (24.1%) and fast-track journals (29.2%) qualify domestic institutions ("the Indian Constitution," "the Supreme Court of India") 3.7 to 4.4 times as often as US law reviews (6.6%), a gap that survives (2.5x to 3.1x) even when every Bluebook "U.S. Const." citation is added to the US baseline. Second, extracting 91,152 footnotes from 950 PDFs exposes both a footnote depth chasm (median 194.5 footnotes per US article vs. 46.0 in Indian flagships and 13.0 in fast-track journals) and a 19-fold one-way judicial mirror (32.3% of Indian flagship articles cite foreign courts vs. 1.67% of US articles citing Indian courts). In Indian flagship citation networks, American judge Richard Posner ranks fifth overall in influence, while the US top-20 authority list is 100% Western.',
          'Third, tracking 2013 to 2026 vocabulary refutes fears that Indian constitutional writers abandoned doctrinal critique after 2014: external institutional-realism vocabulary spiked in crisis waves (2015 NJAC, 2019 to 2025) layered on top of rising or steady internal doctrinal analysis. Across 8,890 balanced single articles, topic modeling shows Indian scholarship heavily over-indexing on insolvency (4.17x), writ procedure (3.04x), arbitration (2.80x), corporate/SEBI law (2.57x), and intellectual property (2.43x), while sharply under-indexing on civil-rights and statutory-litigation infrastructure (1.86% vs. 36.49% in US reviews, or 0.05x).',
          'Five honest limits apply: the corpus covers open-access English-language venues and excludes paywalled print databases like SCC Online or HeinOnline; automated judging reads structured excerpts rather than 100-page manuscripts; lexical AI tracking is a lower bound as newer models shed early phrasing habits; layout-based footnote extraction under-counts endnote-only PDFs; and regional-language legal commentary is not included. Even so, the policy lesson is clear: India\'s sharpest legal thinking already thrives on open blogs, while fixing its journal pipeline requires dismantling volume-driven publishing incentives, teaching quantitative methods across law schools, and enforcing real editorial verification.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'India\'s High-Signal Legal Blogs vs. US & UK Constitutional Blogs',
        courtAndYear: '11 Indian Blogs vs. 9 Western Blogs, 2013 to 2026',
        whatHappened:
          'Benchmarking Indian independent blogs (including ICLP, IndiaCorpLaw, Law and Other Things, and Supreme Court Observer) against same-genre US and UK blogs overturned gloomy stereotypes: Indian high-signal blogs matched Western peers in blind originality (2.60 vs. 2.83 and 2.78) and layered institutional-realism waves atop sustained doctrinal analysis.',
      },
      {
        caseName: 'Generalist NLU Flagship Reviews vs. GNLU Journal of Law & Economics',
        courtAndYear: '11 Flagship Indian Repositories, 1948 to 2026',
        whatHappened:
          'Across five generalist NLU flagship law reviews, only 1 out of 579 clean single articles (0.17%) met the quantitative empirical threshold, a 20x gap behind US flagship reviews (3.48%). Virtually all quantitative empirical work in India\'s flagship tier came from one specialist Law & Economics journal (GNLU\'s GJLE at 8.88%, 19 of 214 articles).',
      },
      {
        caseName: 'Fast-Track Open-Access Journals After November 2022',
        courtAndYear: '9 Indian Fast-Track Repositories, 2021 to 2025',
        whatHappened:
          'Driven by volume-based academic publishing incentives, fast-track open-access venues (17,924 articles) recorded the lowest originality (1.90/5), the highest dependence on URL and news footnotes (23.85%), and a 5.59x same-repository post-ChatGPT surge in synthetic prose, including published PDFs with literal prompt-leakage tags left inside the body text.',
      },
    ],
  },
};

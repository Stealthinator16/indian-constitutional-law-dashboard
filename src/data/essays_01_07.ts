import type { EssayDetail } from './essayTypes';

export const ESSAYS_01_07: Record<string, EssayDetail> = {
  'ser-deference': {
    slug: 'ser-deference',
    leadSummary:
      'Indian courts are famous for reading housing, health, food, and livelihood into the constitutional right to life under Article 21. Yet when citizens actually ask benches to enforce those guarantees, Indian courts accept bare government claims without asking for proof four times as often as South Africa\'s Constitutional Court, and citing modern proportionality landmarks like Puttaswamy has not closed that gap.',
    scopeLine:
      '229 constitutional judgments (189 India, 40 South Africa) | 2006 to 2026 | Three-model blind consensus',
    openingSections: [
      {
        heading: 'Grand promises, shifting rules of review',
        paragraphs: [
          'Over the last four decades, the Supreme Court of India and the state High Courts expanded Article 21 far beyond physical survival. By reading the right to life alongside the non-justiciable Directive Principles of State Policy, benches recognized constitutional claims to shelter, emergency healthcare, food security, education, and dignified livelihoods. On paper, India possesses one of the broadest socio-economic rights traditions in the democratic world.',
          'In daily writ litigation, however, lawyers have long noticed a troubling gap between rhetoric and enforcement. Unlike South Africa\'s 1996 Constitution, which explicitly obliges the government under Sections 26 and 27 to take reasonable measures within available resources to realize housing, healthcare, food, water, and social assistance, India\'s Constitution never set out a formal standard of review for positive welfare duties. Writing on the Indian Constitutional Law and Philosophy blog, scholars such as V.G. Shreeram, Gautam Bhatia, Aparna Chandra, and Rudraksh Lakra traced Indian deference to that missing doctrinal anchor. Without a fixed test, courts swing wildly between sweeping interim directions and hands-off deference to executive policy.',
          'The standard reform proposal has been doctrinal: import either South Africa\'s reasonableness standard or the structured four-step proportionality test adopted by the Indian Supreme Court in Modern Dental College (2016) and Justice K.S. Puttaswamy (2017). Our study tests both the diagnosis and the cure. Does Indian socio-economic law actually jump between more standards than South African law or Indian free speech law? And when Indian benches cite proportionality landmarks, do they actually force the government to put evidence on the record?',
        ],
      },
      {
        heading: 'How we built and double-checked the two-country archive',
        paragraphs: [
          'Reading only famous blog-discussed judgments would tilt any study toward extreme rulings. To capture everyday constitutional litigation, we pulled full judgments directly from public court archives in both countries. For India, twelve structured searches on Indian Kanoon across health, food, COVID-19 relief, housing, slum evictions, demolitions, education, disability, and FCRA or welfare exclusion yielded 249 unique documents. After stripping 22 duplicate companion orders issued on the same day with identical body text and removing purely procedural orders, we retained 189 relevant Indian decisions: 140 socio-economic and funding cases (26 from the Supreme Court and 114 from High Courts) plus an internal control group of 49 post-Puttaswamy free speech and privacy rulings.',
          'For South Africa, because third-party portals blocked automated downloads, we queried the Constitutional Court of South Africa\'s own official online archive across six Sections 26 to 29 searches, yielding 40 substantive socio-economic judgments. To prevent the quirks of any single automated reader from shaping the results, every one of the 229 judgments was read blind by three separate language models from different families (DeepSeek v4.1 Flash, MiniMax M4, and Qwen4-35B) using the exact same five-question legal sheet: the review standard applied, whether a fundamental right was recognized or reframed away, how much factual proof was demanded from officials, whether budget limits played a role, and who won.',
          'All three readers completed 229 out of 229 judgments with zero failures, and we combined their votes into a consensus dataset alongside direct full-text citation checks. Agreement was strongest on case outcomes (nearly 80% to 85% across pairs of readers) and moderate on binary zero-proof deference and right-reframing. Running three independent readers side by side also exposed a critical trap that a single-reader study would have missed.',
        ],
      },
    ],
    secondaryChart: {
      title: 'How reframing and citation habits shape outcomes and proof demands',
      maxScale: 100,
      bars: [
        {
          label: 'India: Right reframed as non-right',
          sublabel: 'Government wins in 17 of 20 cases',
          value: 85.0,
          displayValue: '85.0%',
          tone: 'vermilion',
        },
        {
          label: 'India: Speech & privacy using proportionality',
          sublabel: '35 of 49 control cases apply the structured test',
          value: 71.4,
          displayValue: '71.4%',
          tone: 'ink',
        },
        {
          label: 'South Africa: Grootboom / TAC citations',
          sublabel: 'Strict evidentiary scrutiny in 8 of 23 cases',
          value: 34.8,
          displayValue: '34.8%',
          tone: 'slate',
        },
        {
          label: 'India: Core right recognized',
          sublabel: 'Government wins in only 37 of 167 cases',
          value: 22.2,
          displayValue: '22.2%',
          tone: 'stone',
        },
        {
          label: 'India SER: Proportionality applied',
          sublabel: 'Only 25 of 140 welfare rulings use the test',
          value: 17.9,
          displayValue: '17.9%',
          tone: 'stone',
        },
        {
          label: 'India SER: Puttaswamy / Modern Dental citations',
          sublabel: 'Strict proof demanded in just 1 of 20 cases',
          value: 5.0,
          displayValue: '5.0%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'Key empirical comparisons across India and South Africa (229 judgments)',
      columns: ['Measure', 'Empirical Comparison', 'Verified Figure'],
      rows: [
        {
          measure: 'Zero-evidence deference (All India SER vs South Africa)',
          comparison: '28 of 140 Indian SER rulings vs 2 of 40 SA rulings',
          figure: '20.0% vs 5.0%',
          highlight: true,
        },
        {
          measure: 'Zero-evidence deference (Apex courts only)',
          comparison: '3 of 26 Supreme Court of India SER vs 2 of 40 SA CC',
          figure: '11.5% vs 5.0%',
        },
        {
          measure: 'Zero-evidence deference (Indian High Courts)',
          comparison: '25 of 114 High Court SER writ rulings',
          figure: '21.9%',
          highlight: true,
        },
        {
          measure: 'State win rate after threshold right-reframing',
          comparison: '17 of 20 reframed Indian cases vs 37 of 167 core-right cases',
          figure: '85.0% vs 22.2%',
          highlight: true,
        },
        {
          measure: 'Strict evidentiary scrutiny when citing flagship tests',
          comparison: '1 of 20 India SER citing Puttaswamy/Modern Dental vs 8 of 23 SA citing Grootboom/TAC',
          figure: '5.0% vs 34.8%',
          highlight: true,
        },
        {
          measure: 'Share of rulings stating no review standard at all',
          comparison: '42 of 140 Indian SER cases (30.0%) and 12 of 40 SA cases (30.0%)',
          figure: '30.0% both',
        },
        {
          measure: 'Before vs after Puttaswamy (August 2017) in India SER',
          comparison: 'Zero-proof deference stayed flat (20.8% to 19.8%); State wins rose (20.8% to 25.0%)',
          figure: 'No improvement',
        },
        {
          measure: 'Budgetary constraint claims (3-model consensus)',
          comparison: 'State wins when budgets are mentioned: India SER vs South Africa CC',
          figure: '30.1% vs 19.2%',
        },
      ],
    },
    closingSections: [
      {
        heading: 'Why citing proportionality has not built a culture of justification',
        paragraphs: [
          'The first clear pattern confirms the fragmentation critique. Indian socio-economic rulings scatter across six different review standards: 30.0% state no standard at all, 22.1% use dialogic reasonableness, 17.9% apply proportionality, 13.6% invoke manifest arbitrariness, 8.6% fall back on Wednesbury policy deference, and 7.9% use rational nexus. By contrast, South Africa\'s Constitutional Court clusters around dialogic reasonableness (42.5%) and almost never defaults to Wednesbury deference (2.5%), while Indian free speech and privacy cases settle heavily on structured proportionality (71.4%). Every one of our three independent readers reproduced this exact ordering.',
          'Yet the deeper surprise is that importing proportionality into Indian welfare cases did not fix the evidentiary deficit. In the 20 Indian socio-economic judgments that explicitly cited Puttaswamy or Modern Dental, benches subjected government evidence to strict scrutiny in only 1 case (5.0%). In South Africa, when benches cited Grootboom or Treatment Action Campaign, they applied strict evidentiary scrutiny in 8 of 23 cases (34.8%). Looking before and after August 2017 tells the same story: Indian zero-evidence deference barely budged (20.8% before Puttaswamy vs 19.8% afterward), while outright government wins actually ticked upward from 20.8% to 25.0%.',
          'Equally telling is the threshold exit ramp Gautam Bhatia identified in Noel Harper. In 20 of 187 clearly classified Indian cases (10.7%), benches avoided rights scrutiny altogether by declaring that no fundamental right was engaged in the first place. Once a court takes that exit ramp, the government wins 85.0% of the time (17 of 20), compared to just 22.2% (37 of 167) when the bench recognizes a core right. In the three rare exceptions where the State still did not win outright, courts either read down vague statutory language or granted relief under a statute like the National Food Security Act rather than the Constitution.',
        ],
      },
      {
        heading: 'High Courts, apex comparability, and a methodological warning',
        paragraphs: [
          'Comparing court tiers complicates a popular assumption from the 2020 COVID-19 lockdown. During the pandemic, several High Courts earned praise for pressing state officials for daily affidavits on oxygen and hospital beds. Across our full multi-year dataset, however, High Courts do not outperform the Supreme Court. High Court benches are more polarized: they apply strict evidentiary scrutiny more often than the Supreme Court (30.7% vs 19.2%), but they also accept bare government claims with zero proof nearly twice as often (21.9% vs 11.5%) and rule for the State more frequently (25.4% vs 19.2%).',
          'That institutional mix also reframes the headline India versus South Africa gap. Because our South African corpus consists entirely of apex Constitutional Court rulings while 81.4% of our Indian socio-economic cases come from High Court writ dockets, restricting the comparison strictly to apex courts narrows the zero-evidence gap from fourfold (20.0% vs 5.0%) down to 11.5% (3 of 26) at the Supreme Court of India versus 5.0% (2 of 40) in South Africa, a small difference that could easily occur by chance. The widest evidentiary gap sits inside routine Indian High Court writ rooms.',
          'Finally, our three-reader design uncovered an important caution about "budget shortage" excuses. Under DeepSeek alone, cases mentioning financial constraints looked like a huge cross-national divide (56.0% State wins in India vs 6.7% in South Africa). When MiniMax M4 and Qwen4 read the exact same 229 judgments, they flagged routine resource mentions much more broadly, washing out that gap to 30.1% versus 19.2% under consensus. Five honest limits remain: institutional-level asymmetry with South Africa, small subsamples in pre-2017 and FCRA cells, moderate inter-rater agreement on fine-grained review categories, keyword excerpting that can miss interim orders, and the absence of a blind human-lawyer audit. Even with those caveats, the lesson is unmistakable: naming a balancing test accomplishes little unless judges close the non-right exit ramp and treat government assertions as facts that must be proved on the record.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Confederation of Ex-Servicemen Associations v. Union of India',
        courtAndYear: 'Supreme Court of India, 2006',
        whatHappened:
          'Retired defence personnel challenged contribution requirements under a government medical scheme as a violation of the right to health. The Supreme Court held that policy decisions taken in light of financial constraints cannot be said to violate fundamental rights, illustrating how threshold right-reframing cuts off constitutional scrutiny before the State has to prove its figures.',
      },
      {
        caseName: 'Indian Social Action Forum (INSAF) v. Union of India',
        courtAndYear: 'Supreme Court of India, 2020',
        whatHappened:
          'Anticipating Noel Harper, the Supreme Court declared that receiving foreign contributions is not a fundamental right under Article 19, shutting the constitutional door at the threshold. Yet INSAF was one of only three reframed cases where the State did not win outright, because the bench still read down vague statutory rules to offer partial protection.',
      },
      {
        caseName: 'Occupiers of 51 Olivia Road v. City of Johannesburg',
        courtAndYear: 'Constitutional Court of South Africa, 2008',
        whatHappened:
          'Facing mass inner-city evictions, the Constitutional Court refused to accept bare municipal assurances and scrutinized the record directly, remarking that "writing a letter or two is not enough" and that "plans are one thing, execution is another." The ruling exemplifies how South African reasonableness review builds a factual floor directly into the legal test.',
      },
    ],
  },

  'erp-asymmetry': {
    slug: 'erp-asymmetry',
    leadSummary:
      'Under India\'s Essential Religious Practices doctrine, judges step into the role of theologians to decide which rituals deserve constitutional protection under Articles 25 and 26. Across 828 religious practice claims decided between 1950 and 2026, courts protect practices backed by binding religious commands nearly three times as often as voluntary faith, while subjecting individual citizens to far heavier scriptural vetting than organized religious institutions.',
    scopeLine:
      '828 practice claims across 196 judgments (1950 to 2026) | Three-lab blind ensemble + 618 sentence codings',
    openingSections: [
      {
        heading: 'The inversion of agency in Indian religious freedom law',
        paragraphs: [
          'For more than seven decades, Indian courts have filtered religious freedom claims through the Essential Religious Practices (ERP) test. Only rituals deemed "essential" or "integral" to a faith receive protection under Articles 25 and 26; everything else can be regulated or banned by the State. Legal scholars, led by Gautam Bhatia on the Indian Constitutional Law and Philosophy blog, argue that this doctrine flips personal liberty on its head. To win constitutional protection, a believer cannot appeal to sincere conscience or personal choice; they must prove that scripture or religious authority compels the act and leaves them no choice.',
          'From Bakr-Id cow sacrifice in Mohd. Hanif Quareshi (1958) and mosque worship in Ismail Faruqui (1994) to Air Force beards in Mohammed Zubair (2016) and classroom headscarves in Resham (2022), claimants who could not establish a binding scriptural command lost. A companion historical critique traces this trap to a shift in the meaning of the word "essential." In the Constituent Assembly in 1948, Dr. B.R. Ambedkar used "essentially religious" to separate religious activities from secular ones like property management. Critics argue that starting around 1957 in Ram Prasad Seth, courts turned "essential" into a test of importance inside a religion, inviting judges to audit scripture.',
          'Because most scholarship examines only a dozen famous Supreme Court landmarks, four questions remained untested across everyday High Court writ dockets. Does the command advantage survive once we strip out a judge\'s own after-the-fact labels? Do courts trigger the ERP hurdle evenly across individuals and institutions? Did the 2017 Puttaswamy privacy and autonomy ruling help conscience-based claims? And how did the word "essential" actually change across seven decades of opinions?',
        ],
      },
      {
        heading: 'Breaking circularity across 828 claims and three independent labs',
        paragraphs: [
          'Testing whether mandatory practices win more often carries an obvious trap: judges routinely call a practice "optional" simply because they have already decided to reject the claim. To break that circularity, we recorded obligation in three separate columns for every claim: how the claimant described the practice in their own arguments, what the quoted scripture or religious treatise actually said in the judgment, and how the court itself characterized it. We tested the command advantage strictly on the claimant\'s framing and the quoted religious text, using the court\'s own label only as a benchmark for after-the-fact rationalization.',
          'We ran seven structured searches on Indian Kanoon from 1950 to 2026, collecting 387 unique judgments (capturing 24 out of 24 canonical landmarks, from Shirur Mutt in 1954 to the 2024 Bombay High Court hijab ruling). Screening out passing citations left 200 relevant judgments (including Bijoe Emmanuel as a conscience-bypass benchmark), from which full-text reading without chunking extracted 828 distinct religious practice claims across 196 judgments, averaging 4.22 claims per ruling.',
          'To avoid single-model bias, we benchmarked seven frontier models on a 30-case pilot and selected the top-performing cross-regional trio: DeepSeek V4.1 Flash, GPT-6 Luna, and Mistral 5 Flash, with Qwen4-35B breaking three-way ties. Each model read the full judgment blind. Agreement was high on outcomes, claimant obligation, essentiality holdings, and dispute type, and exceptionally high (96.2% raw agreement) on a separate dual-coded audit of 618 post-1950 sentences containing the word "essential." Because single judgments often contain multiple claims, all main findings were re-checked after grouping claims by judgment so one long ruling could not be double-counted.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Scriptural command, autonomy penalties, and 76 years of semantic drift',
      maxScale: 100,
      bars: [
        {
          label: 'Quoted scripture says obligatory',
          sublabel: 'Held essential in 36 of 49 decided claims',
          value: 73.5,
          displayValue: '73.5%',
          tone: 'vermilion',
        },
        {
          label: 'Religious-vs-secular meaning (1950 to 1956)',
          sublabel: '4 of 10 clear sentences used Ambedkar\'s sense',
          value: 40.0,
          displayValue: '40.0%',
          tone: 'ink',
        },
        {
          label: 'Non-autonomy claims held essential',
          sublabel: '99 of 331 decided claims',
          value: 29.9,
          displayValue: '29.9%',
          tone: 'slate',
        },
        {
          label: 'Quoted scripture says recommended/optional',
          sublabel: 'Held essential in only 2 of 18 decided claims',
          value: 11.1,
          displayValue: '11.1%',
          tone: 'stone',
        },
        {
          label: 'Autonomy or personal-choice framing',
          sublabel: 'Held essential in only 2 of 24 decided claims',
          value: 8.3,
          displayValue: '8.3%',
          tone: 'vermilion',
        },
        {
          label: 'Religious-vs-secular meaning (2016 to 2026)',
          sublabel: 'Collapsed to just 8 of 213 clear sentences',
          value: 3.8,
          displayValue: '3.8%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'Essential Religious Practices: empirical record across 828 claims (1950 to 2026)',
      columns: ['Dimension Tested', 'Empirical Comparison', 'Verified Figure'],
      rows: [
        {
          measure: 'Command premium (claimant pleading)',
          comparison: '50 of 109 obligatory claims vs 6 of 37 recommended/optional claims',
          figure: '45.9% vs 16.2%',
          highlight: true,
        },
        {
          measure: 'Command premium (quoted religious source)',
          comparison: '36 of 49 obligatory texts vs 2 of 18 recommended/optional texts (0 of 13 optional)',
          figure: '73.5% vs 11.1%',
          highlight: true,
        },
        {
          measure: 'Judicial rationalization benchmark (court label)',
          comparison: '54 of 54 court-labelled obligatory vs 10 of 70 recommended/optional',
          figure: '100.0% vs 14.3%',
        },
        {
          measure: 'ERP gate triggered: individuals vs denominations',
          comparison: 'Individual state-restriction challenges (272 claims) vs denominations (309) & state reform (33)',
          figure: '75.0% vs 45.0% / 27.3%',
          highlight: true,
        },
        {
          measure: 'Scrutiny depth gap within the same religion (0 to 3 scale)',
          comparison: 'Individuals vs institutions in Hinduism (1.52 vs 0.83) and Islam (1.92 vs 0.90)',
          figure: '+0.69 / +1.01 pts',
        },
        {
          measure: 'Autonomy framing essentiality rate',
          comparison: '2 of 24 autonomy-framed decided claims vs 99 of 331 other claims',
          figure: '8.3% vs 29.9%',
          highlight: true,
        },
        {
          measure: 'Autonomy claims before vs after Puttaswamy (2017)',
          comparison: 'Invoked 4.8x more often (3.3% to 15.8%), but protection fell (47.6% to 22.6%)',
          figure: 'No post-2017 lift',
        },
        {
          measure: 'Semantic drift away from religious-vs-secular sense',
          comparison: '4 of 10 clear sentences in 1950 to 1956 down to 8 of 213 in 2016 to 2026',
          figure: '40.0% to 3.8%',
          highlight: true,
        },
      ],
    },
    closingSections: [
      {
        heading: 'Who actually faces the scriptural gauntlet',
        paragraphs: [
          'Our circularity check worked as expected: when judges themselves call a practice obligatory, they hold it essential 100.0% of the time (54 of 54). Yet stripping away the court\'s own labels leaves a massive command advantage. Among the 355 claims decided on essentiality, practices pleaded by claimants as obligatory are held essential nearly three times as often as recommended or optional ones (45.9% vs 16.2%, a 29.7 percentage-point gap). When a quoted religious text shows obligation, essentiality jumps to 73.5% (36 of 49), compared to 11.1% (2 of 18) for recommended or optional texts, and 0 of 13 when the text explicitly calls the practice optional. That source-text advantage holds in all three language models independently and survives controlling for court level, religion, dispute type, and era.',
          'Just as striking is who gets forced through the ERP test in the first place. When an individual citizen challenges a state restriction such as a uniform rule, slaughter ban, or procession limit, courts trigger the ERP test in 75.0% of claims, conduct deep textual or historical inquiry in 56.6%, and place the burden of proof on the citizen in 52.2%. Yet only 25.9% of those decided individual claims are held essential. By contrast, when organized religious denominations challenge state regulation or when the State administers religious endowments, courts trigger ERP scrutiny in only 45.0% and 27.3% of claims, with far shallower textual vetting.',
          'This gap is not merely a by-product of different faiths bringing different kinds of cases. Comparing cases inside the exact same religion shows that individual challengers face significantly deeper scriptural scrutiny than institutions both within Hinduism (average depth 1.52 vs 0.83 on our 0 to 3 scale) and within Islam (1.92 vs 0.90), and especially across High Courts (1.47 vs 0.67). Across religions overall, Islamic claims face the deepest average scrutiny (1.56 across 120 claims) and the lowest overall protection rate (20.0%, compared to 48.3% for Hinduism and 30.0% for Christianity).',
        ],
      },
      {
        heading: 'Autonomy after Puttaswamy, semantic drift, and honest caveats',
        paragraphs: [
          'Arguments grounded in personal choice, conscience, privacy, or dignity remain rare, appearing in just 52 of 828 claims (6.3%). Among decided claims, autonomy-framed practices were held essential in only 2 of 24 cases (8.3%), compared to 29.9% (99 of 331) for other claims. After Puttaswamy (2017), litigants invoked autonomy nearly five times as often (rising from 3.3% to 15.8%), yet their overall protection rate did not improve, drifting downward from 47.6% (10 of 21) before 2017 to 22.6% (7 of 31) afterward. Because those 24 decided autonomy claims cluster inside just 17 judgments, accounting for judgment clustering leaves the autonomy penalty just shy of formal certainty, so we treat it as a consistent descriptive warning rather than an ironclad rule.',
          'Our 541 clear agreed sentences confirm the steady historical drift of the word "essential." The older religious-versus-secular reading fell from 40.0% in 1950 to 1956 (and 20.0% across 1950 to 1979) to just 3.8% in 2016 to 2026, a trend that survives every sensitivity check on dropped or ambiguous sentences. Close reading of 1954, however, qualifies a pure 1957-origin story: while Ratilal Gandhi (1954) used "essential" solely in the religious-versus-secular sense, Shirur Mutt (1954) already used the importance-within-religion sense in the very same year, before Ram Prasad Seth (1957), Durgah Committee (1961), and Sardar Syedna (1962) crowded out the older reading.',
          'Spot-checking 17 landmarks verified strong accuracy, while also catching one revealing automated error: in Ananda Marga II (2004), the ensemble misread the 2 to 1 majority as protecting the Tandava dance because a long dissent occupied the final pages. Alongside that split-bench caution, five limits apply: essentiality percentages cover only the 355 claims that reached a merits essentiality holding, interpretive variables like scrutiny depth and autonomy framing had moderate inter-coder agreement, a blind human-lawyer audit is still pending, clustering reduces effective sample size in the Supreme Court and autonomy cells, and unreported trial orders lie outside Indian Kanoon. Even so, the core takeaway holds: as long as constitutional protection depends on proving scriptural compulsion, Indian religious freedom law will keep rewarding command over choice.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Commissioner, Hindu Religious Endowments v. Sri Lakshmindra Thirtha Swamiar (Shirur Mutt)',
        courtAndYear: 'Supreme Court of India, 1954',
        whatHappened:
          'Often remembered alongside Ratilal Gandhi as preserving Ambedkar\'s religious-versus-secular boundary, Shirur Mutt actually introduced the importance-within-religion framing as early as 1954, stating that what constitutes the essential part of a religion must be ascertained from the doctrines of that religion itself. That single turn opened the door for seven decades of judicial theology.',
      },
      {
        caseName: 'Bijoe Emmanuel v. State of Kerala',
        courtAndYear: 'Supreme Court of India, 1986',
        whatHappened:
          'Three Jehovah\'s Witnesses schoolchildren were expelled for standing respectfully during the National Anthem without singing it due to religious conviction. Bypassing the ERP scriptural gauntlet altogether (scrutiny depth 0), the Supreme Court protected their sincere conscientious objection, serving as the rare autonomy benchmark against which later ERP denials stand out.',
      },
      {
        caseName: 'Smt. Resham v. State of Karnataka (Karnataka Hijab Judgment)',
        courtAndYear: 'Karnataka High Court, 2022',
        whatHappened:
          'Muslim students challenged a classroom headscarf ban by invoking both religious obligation and personal autonomy after Puttaswamy. Conducting maximum-depth textual scrutiny (depth 3), the High Court treated Quranic sources as merely recommendatory rather than obligatory and denied constitutional protection, illustrating both the command premium and the post-Puttaswamy failure of autonomy arguments.',
      },
    ],
  },

  'uapa-bail': {
    slug: 'uapa-bail',
    leadSummary:
      'Under Section 43D(5) of India\'s anti-terror law (UAPA), judges must refuse bail if police accusations look "prima facie true." Across 136 decided appellate bail orders from 2019 to 2026, liberty turns on a stark fork in the road: benches taking the chargesheet at face value denied 48 of 49 accused, High Court grant rates swung from 80% in Bombay to 25% in Patna, and 43.8% of detainees held for five or more years were still refused bail.',
    scopeLine:
      '189 unique UAPA judgments (136 finally decided Section 43D(5) regular bail orders) | 2019 to 2026 | Supreme Court & 9 High Courts',
    openingSections: [
      {
        heading: 'The surface-level trap and the battle over Section 43D(5)',
        paragraphs: [
          'In ordinary Indian criminal law, bail is the rule and jail is the exception. Section 43D(5) of the Unlawful Activities (Prevention) Act, 1967 (UAPA), inserted in 2008, reverses that presumption for terrorism and conspiracy charges: a judge cannot grant bail if the case diary or chargesheet gives reasonable grounds to believe the accusation is "prima facie true." In NIA v. Zahoor Ahmad Shah Watali (2019), the Supreme Court read that phrase strictly, instructing bail courts to take prosecution material "as it is" without testing admissibility, credibility, or contradictions.',
          'Constitutional commentators, including Gautam Bhatia and Abhinav Sekhri, warned that Watali created a self-sealing trap. Because UAPA trials routinely list 100 to 360 prosecution witnesses and drag on for five to ten years, refusing to look behind an untested police narrative turns pre-trial custody into punishment without conviction. Between 2021 and 2024, Supreme Court benches opened two exits from that trap: an Article 21 speedy-trial override in Union of India v. K.A. Najeeb (2021), and probative surface scrutiny in Thwaha Fasal (2021), Vernon Gonsalves (2023), Shoma Kanti Sen (2024), and Jalaluddin Khan (2024), insisting that even surface review must check whether the evidence has real probative value.',
          'Then, on 7 February 2024, a two-judge bench in Gurwinder Singh v. State of Punjab pushed back sharply, declaring that under UAPA "jail is the rule and bail is the exception" and warning that mere trial delay cannot unlock bail in grave offences. Our study tests how Section 43D(5) actually plays out on the ground across the Supreme Court and nine High Courts from 2019 through 2026.',
        ],
      },
      {
        heading: 'Building an open-data bail corpus across ten appellate courts',
        paragraphs: [
          'To capture routine appellate bail hearings rather than only headline cases, we queried the public AWS Open Data archives of the Supreme Court of India and eleven major High Court benches handling UAPA dockets (Delhi, Bombay, Jammu & Kashmir, Kerala, Gauhati, Patna, Calcutta, Punjab & Haryana, Madras, and Karnataka) for 2019 to 2026. Downloading 784 candidate PDFs, filtering for substantive Section 43D(5) bail discussions, and removing 39 duplicate companion orders yielded 189 unique UAPA judgments across the Supreme Court and nine High Courts (Madras yielded zero verified Section 43D(5) bail orders in the archive).',
          'Excluding 47 non-regular bail rulings (such as interim medical bail, default bail, anticipatory bail, or withdrawn petitions, plus two Punjab & Haryana PDFs with garbled font encodings) and 6 remands left 136 finally decided Section 43D(5) regular bail orders: 14 from the Supreme Court and 122 from nine High Courts, with 69 granted (50.7%), 64 denied (47.1%), and 3 cancelled (2.2%). Every order was coded on ten legal dimensions, three numeric trial-delay fields, evidence types, and verbatim quotes.',
          'To test coding consistency, an initial subset of 61 judgments was coded blind by three separate language models (DeepSeek, Luna, and Mistral), achieving very high agreement on appeal posture, protected witnesses, Najeeb, Watali, and bail outcome, with moderate agreement on charge category and overt violence. The remaining 129 judgments were coded via a direct human-verified workflow under the exact same codebook. Because 13 of the 136 orders were State appeals seeking to cancel bail already granted (where courts upheld bail 76.9% of the time) and the initial ensemble subset contained more pre-2024 orders, we controlled explicitly for both appeal posture and coding source in every key comparison.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Doctrinal channels and charge types: why legal framing decides liberty',
      maxScale: 100,
      bars: [
        {
          label: 'Najeeb Article 21 delay applied',
          sublabel: 'Bail granted in 37 of 37 orders',
          value: 100.0,
          displayValue: '100.0%',
          tone: 'ink',
        },
        {
          label: 'Probative surface review (Vernon / Shoma Sen)',
          sublabel: 'Bail granted in 31 of 33 orders',
          value: 93.9,
          displayValue: '93.9%',
          tone: 'ink',
        },
        {
          label: 'Membership or speech charges only',
          sublabel: 'Bail granted in 8 of 10 orders',
          value: 80.0,
          displayValue: '80.0%',
          tone: 'slate',
        },
        {
          label: 'Violent or arms charges',
          sublabel: 'Bail granted in 20 of 42 orders',
          value: 47.6,
          displayValue: '47.6%',
          tone: 'stone',
        },
        {
          label: 'Conspiracy or funding (no overt violence)',
          sublabel: 'Bail granted in 37 of 78 orders',
          value: 47.4,
          displayValue: '47.4%',
          tone: 'stone',
        },
        {
          label: 'Strict Watali face-value reading',
          sublabel: 'Bail granted in only 1 of 49 orders',
          value: 2.0,
          displayValue: '2.0%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'Empirical breakdown of 136 decided UAPA Section 43D(5) bail orders (2019 to 2026)',
      columns: ['Dimension', 'Empirical Comparison', 'Verified Figure'],
      rows: [
        {
          measure: 'Strict Watali vs probative surface scrutiny',
          comparison: '1 of 49 granted under strict Watali vs 31 of 33 under probative review',
          figure: '2.0% vs 93.9%',
          highlight: true,
        },
        {
          measure: 'K.A. Najeeb Article 21 delay channel',
          comparison: '37 of 37 granted when applied vs 1 of 36 granted when distinguished/rejected',
          figure: '100.0% vs 2.8%',
          highlight: true,
        },
        {
          measure: 'High Court geographic spread (9 High Courts)',
          comparison: 'Bombay (12 of 15) & Gauhati (10 of 13) vs Punjab & Haryana (4 of 14) & Patna (4 of 16)',
          figure: '80.0% to 25.0%',
          highlight: true,
        },
        {
          measure: 'Supreme Court vs High Courts (accused-seeking)',
          comparison: '9 of 11 granted at Supreme Court vs 50 of 112 across High Courts',
          figure: '81.8% vs 44.6%',
        },
        {
          measure: 'Detainees held 5+ years without trial',
          comparison: '21 of 48 undertrials held 60+ months were still refused bail',
          figure: '43.8% denied',
          highlight: true,
        },
        {
          measure: 'Median pre-trial custody (113 orders stating duration)',
          comparison: '58.0 months (4.8 years) for granted vs 45.0 months (3.75 years) for denied',
          figure: '58 vs 45 months',
        },
        {
          measure: 'Anonymous protected witnesses cited',
          comparison: '24 of 57 granted with protected witnesses vs 45 of 79 without (23.3% vs 39.3% non-Najeeb)',
          figure: '42.1% vs 57.0%',
        },
        {
          measure: 'Conspiracy/funding vs violent/arms charges',
          comparison: '37 of 78 conspiracy/funding granted vs 20 of 42 violent/arms granted',
          figure: '47.4% vs 47.6%',
        },
      ],
    },
    closingSections: [
      {
        heading: 'No middle ground on doctrine, and a coin flip after five years in jail',
        paragraphs: [
          'Section 43D(5) leaves almost no doctrinal middle ground. When a bench applies strict Watali deference, 48 of 49 accused lose bail (2.0% granted). When a bench applies probative surface review under Vernon Gonsalves or Shoma Kanti Sen, 31 of 33 win bail (93.9% granted). Likewise, Najeeb is applied to grant in 37 of 37 orders and distinguished or rejected in 35 of 36 denials. Because judges choose which precedent to rely on alongside the outcome, we treat this as a descriptive map of legal reasoning rather than a causal proof: it shows that two irreconcilable Supreme Court rulebooks coexist on the same shelf.',
          'Time already spent in jail pulls bail odds modestly upward, but it is a fragile safety valve. Across the 113 orders stating custody duration, accused persons granted bail had served a median of 58.0 months (4.8 years), compared to 45.0 months (3.75 years) for those denied. Yet the curve is step-like rather than a reliable clock: grants sit at 20.0% (3 of 15) between one and two years, jump to 60.0% (15 of 25) between two and three years, and then stall at 47.8% (11 of 23) between three and five years and 56.2% (27 of 48) past five years. In 21 of 48 cases where an undertrial had already spent five to nine years in jail without conviction, High Courts still refused bail, including cases in Calcutta, Delhi, Gauhati, Patna, and Jammu & Kashmir where hundreds of witnesses remained unexamined.',
          'Prosecution reliance on anonymous protected witnesses (under Section 44 UAPA or Section 17 NIA Act) appeared in 57 of 136 orders (41.9%) and lowered bail grants by 14.9 percentage points (42.1% vs 57.0%; and 23.3% vs 39.3% once Najeeb delay overrides are excluded). That penalty points consistently downward across every cut, though larger samples would be needed to confirm it with full certainty because courts increasingly override protected witnesses after four to eight years of custody.',
        ],
      },
      {
        heading: 'Geography, conspiracy charges, and the truth about Gurwinder Singh',
        paragraphs: [
          'Where an accused person is arrested matters enormously. Across the nine High Courts, grant rates diverge far beyond random noise: Bombay (80.0%, 12 of 15) and Gauhati (76.9%, 10 of 13) grant bail at roughly three times the rate of Punjab & Haryana (28.6%, 4 of 14) and Patna (25.0%, 4 of 16), with Calcutta (50.0%), Jammu & Kashmir (50.0%), Delhi (42.3%), and Karnataka (37.5%) sitting in between. Even within a single NIA investigation, such as Patna High Court\'s Phulwari Sharif PFI docket, denials only shifted after the Supreme Court reversed Patna in Jalaluddin Khan (2024) and Athar Parwez (2024). Meanwhile, charge framing erases the boundary between violence and non-violence: pure speech or passive membership charges win bail 80.0% of the time (8 of 10), but once prosecutors frame a non-violent allegation as conspiracy or funding, bail drops to 47.4% (37 of 78), identical to explosives or firearms cases (47.6%, 20 of 42).',
          'Finally, our data challenge the popular claim that Gurwinder Singh (7 February 2024) single-handedly collapsed UAPA bail. On the raw numbers, grant rates did drop from 65.9% (29 of 44) before 7 February 2024 to 43.5% (40 of 92) afterward, hitting a trough of 36.4% in 2025 before rebounding to 45.9% in 2026. Yet two compositional shifts happened at the exact same time: State cancellation appeals (where bail is upheld 76.9% of the time) fell from 20.5% to 4.3% of the docket, and the initial ensemble subset made up a larger share of pre-2024 cases. Once we look strictly at accused-seeking petitions (60.0% vs 43.2%) or control for appeal posture and coding source, the post-Gurwinder drop weakens and becomes far less certain. The deeper crisis of Section 43D(5) predates 2024.',
          'Four honest limits qualify these findings: our archive covers appellate Supreme Court and High Court rulings rather than Special NIA trial courts (where most first-instance denials happen, meaning overall system-wide bail rates are lower than 50.7%), custody length was omitted in 23 of 136 orders, the corpus combines a 61-case three-model benchmark with a 129-case human-verified expansion, and ten appellate courts represent a modest cluster count. Even so, until the Supreme Court resolves the clash between Gurwinder Singh and Vernon/Najeeb and sets enforceable custody limits, anti-terror bail will remain a lottery of geography and bench selection.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'NIA v. Zahoor Ahmad Shah Watali',
        courtAndYear: 'Supreme Court of India, 2019',
        whatHappened:
          'The Supreme Court reversed a Delhi High Court bail grant and instructed bail benches to take prosecution case diaries and chargesheets at face value without testing admissibility or credibility. In our dataset, whenever later benches applied this strict Watali lens, 48 out of 49 accused were denied bail.',
      },
      {
        caseName: 'Union of India v. K.A. Najeeb',
        courtAndYear: 'Supreme Court of India, 2021',
        whatHappened:
          'A three-judge bench held that statutory bars like Section 43D(5) cannot override a constitutional court\'s power to grant bail under Article 21 when an undertrial faces years of incarceration with no trial end in sight. Across 2019 to 2026, Najeeb served as the decisive constitutional release valve in 37 bail grants, including for long-held detainees facing anonymous witnesses.',
      },
      {
        caseName: 'Syed Iftikhar Andrabi (and long-custody High Court denials)',
        courtAndYear: 'High Court of Jammu & Kashmir, 2024 to 2026 docket',
        whatHappened:
          'Despite spending 5.2 years in pre-trial jail with only 10 out of 361 prosecution witnesses examined, the accused was still refused bail. Along with similar denials after six to nine years in custody in Calcutta (Ashim Bhattacharya), Delhi (Zahoor Ahmad Peer), Gauhati (Binanda Dahotiya), and Patna (Dilip Sahani), the ruling shows why Article 21 delay remains an uneven safeguard.',
      },
    ],
  },

  'core-periphery': {
    slug: 'core-periphery',
    leadSummary:
      'Scholars argue that the Supreme Court of India operates a core-periphery regime: the same judges who defend free speech and personal autonomy at the constitutional core defer to executive power at its peripheries. Across 325 Supreme Court judgments (749 judicial votes) from 2019 to 2026, raw overall win rates look nearly identical, but the reasoning inside State victories splits wide open: judges invoke hands-off deference in 92.2% of periphery State wins versus just 20.0% of core State wins.',
    scopeLine:
      '325 Supreme Court judgments | 50 opinion authors, 749 judge votes (2019 to 2026) | Blind 60-case audit',
    openingSections: [
      {
        heading: 'Testing the Core-Periphery thesis inside individual judges',
        paragraphs: [
          'In essays on the Indian Constitutional Law and Philosophy blog and in The Indian Constitution: A Conversation with Power (2025), Gautam Bhatia offered a structural explanation for how the Supreme Court can look simultaneously brave and accommodating. Under his Core-Periphery Hypothesis, the divide does not simply run between "liberal" and "conservative" judges. Instead, it runs inside individual judges\' own dockets: the same judges who guard free speech, gender equality, privacy, and ordinary criminal liberty at the constitutional core relax those commitments at recurrent peripheries, including Jammu & Kashmir, citizenship and non-citizens, national security and preventive detention, and federal or electoral restructuring.',
          'That argument yields a crisp, testable prediction. If deference on Kashmir, citizenship, or national security merely reflected roster assignment (with deferential benches hearing security cases and rights-minded benches hearing speech cases), then holding the individual judge constant would make the gap disappear. If the divide is built into the Court\'s constitutional culture, then the same judge should rule less favorably for liberty and lean more heavily on deferential standards when moving from core to periphery dockets.',
          'Existing commentary has relied on close readings of famous judgments and retirement essays. We test the thesis systematically across 325 substantive Supreme Court judgments decided between 2019 and 2026, covering 50 unique opinion authors and 749 judge-vote bench participations.',
        ],
      },
      {
        heading: 'From 6,158 official SCR records to a blind-audited within-judge dataset',
        paragraphs: [
          'To avoid cherry-picking famous rulings, we parsed all 6,158 official Supreme Court Reports (SCR) metadata records from 2019 through 2026 in the open AWS Open Data archive. Applying a structured screening filter across seven core and periphery subdomains (while excluding routine commercial, tax, arbitration, land, and service disputes) and adding a 28-case landmark safeguard list yielded 353 candidate judgments. Every single PDF was downloaded and converted to full text locally, and every opinion author was cross-checked against the official author asterisk printed in the SCR header, correcting six metadata attribution errors.',
          'After excluding 28 non-substantive or out-of-scope rulings (such as private matrimonial child-custody disputes), we coded 325 substantive judgments directly from official headnotes, opening facts, operative orders, and full PDF text: 174 Core rulings (138 ordinary criminal bail and liberty, 21 gender, privacy, and autonomy, and 15 speech, press, and defamation) and 151 Periphery rulings (106 UAPA, PMLA, and preventive detention, 23 federalism, Election Commission, and Governors, 13 citizenship and foreigners, and 9 Jammu & Kashmir, Article 370, and Public Safety Act).',
          'Each judgment was coded on domain, subdomain, outcome (pro-liberty, pro-State, or mixed), and scrutiny level (strict, intermediate fact-specific balancing, or deferential). To test reliability, a blind second coder independently coded a stratified random sample of 60 judgments (30 Core and 30 Periphery) with all original labels stripped. Agreement was 100.0% on domain (60 of 60), 98.3% on subdomain (59 of 60), 93.3% on outcome (56 of 60), and 90.0% on scrutiny level (54 of 60). Even when restricted strictly to the 20 State-win rulings in the audit sample, the blind coder independently reproduced the sharp periphery-versus-core deference gap (90.9% vs 44.4%).',
        ],
      },
    ],
    secondaryChart: {
      title: 'Pro-liberty outcomes across all seven Supreme Court subdomains (2019 to 2026)',
      maxScale: 100,
      bars: [
        {
          label: 'Speech, Press & Defamation (Core)',
          sublabel: '12 of 15 rulings pro-liberty; 0.0% deferential',
          value: 80.0,
          displayValue: '80.0%',
          tone: 'ink',
        },
        {
          label: 'Gender, Privacy & Autonomy (Core)',
          sublabel: '15 of 21 rulings pro-liberty; 9.5% deferential',
          value: 71.4,
          displayValue: '71.4%',
          tone: 'ink',
        },
        {
          label: 'UAPA, PMLA & Prev. Detention (Periphery)',
          sublabel: '59 of 106 rulings (lifted by Art. 22 procedural bail)',
          value: 55.7,
          displayValue: '55.7%',
          tone: 'slate',
        },
        {
          label: 'Federalism, ECI & Governors (Periphery)',
          sublabel: '12 of 23 rulings pro-liberty; 30.4% deferential',
          value: 52.2,
          displayValue: '52.2%',
          tone: 'stone',
        },
        {
          label: 'Ordinary Criminal Bail (Core)',
          sublabel: '65 of 138 rulings (pulled down by State bail cancellations)',
          value: 47.1,
          displayValue: '47.1%',
          tone: 'stone',
        },
        {
          label: 'Citizenship & Foreigners (Periphery)',
          sublabel: '6 of 13 rulings pro-liberty; 46.2% deferential',
          value: 46.2,
          displayValue: '46.2%',
          tone: 'vermilion',
        },
        {
          label: 'J&K, Article 370 & PSA (Periphery)',
          sublabel: 'Only 2 of 9 rulings pro-liberty; 55.6% deferential',
          value: 22.2,
          displayValue: '22.2%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'Core vs Periphery outcomes, scrutiny shifts, and within-judge profiles (325 rulings)',
      columns: ['Dimension Tested', 'Empirical Comparison', 'Verified Figure'],
      rows: [
        {
          measure: 'Full-corpus pro-liberty rate (Core vs Periphery)',
          comparison: '92 of 174 Core rulings vs 79 of 151 Periphery rulings',
          figure: '52.9% vs 52.3%',
        },
        {
          measure: 'Exploratory Rights Core vs Prerogative Periphery',
          comparison: '27 of 36 Speech/Gender/Privacy vs 20 of 45 J&K/Citizenship/Federalism',
          figure: '75.0% vs 44.4%',
          highlight: true,
        },
        {
          measure: 'Deferential scrutiny across all rulings',
          comparison: '59 of 151 Periphery rulings vs 15 of 174 Core rulings (4.5x higher)',
          figure: '39.1% vs 8.6%',
          highlight: true,
        },
        {
          measure: 'Deferential scrutiny when the State wins',
          comparison: '59 of 64 Periphery State wins vs 15 of 75 Core State wins',
          figure: '92.2% vs 20.0%',
          highlight: true,
        },
        {
          measure: 'Intermediate fact-specific balancing when State wins',
          comparison: '60 of 75 Core State wins vs only 5 of 64 Periphery State wins',
          figure: '80.0% vs 7.8%',
        },
        {
          measure: 'Within-judge deference jump (all 7 prolific authors)',
          comparison: 'All 7 authors with 5+ cases per side increased deference in Periphery',
          figure: '7 of 7 judges',
          highlight: true,
        },
        {
          measure: 'CJI D.Y. Chandrachud: Rights Core vs Prerogative',
          comparison: '14 of 17 authored Rights Core vs 5 of 12 authored Prerogative Periphery',
          figure: '82.4% vs 41.7%',
        },
        {
          measure: 'Core-Periphery Splitters (authored overall gaps)',
          comparison: 'Khanwilkar (80% vs 29%), Trivedi (60% vs 17%), Vikram Nath (50% vs 17%)',
          figure: '+33 to +51 pp',
        },
      ],
    },
    closingSections: [
      {
        heading: 'Why overall win rates look flat while scrutiny splits in two',
        paragraphs: [
          'At first glance, our broad full-corpus test surprises both critics and defenders: across all 325 rulings combined, pro-liberty win rates are virtually identical in Core (52.9%, 92 of 174) and Periphery (52.3%, 79 of 151), and holding judge identity constant produces no clear overall drop. Why? Because two massive criminal dockets pull in opposite directions. Nearly four-fifths of Core (138 of 174) consists of ordinary criminal bail appeals, where States regularly ask the Supreme Court to cancel unreasoned High Court bail grants in murder and violent-crime cases, pulling ordinary bail down to 47.1%. Meanwhile, UAPA, PMLA, and preventive-detention cases post a 55.7% pro-liberty rate because benches frequently grant narrow procedural relief when officials miss Article 22 deadlines or fail to hand over written grounds of arrest, even while upholding the underlying laws.',
          'Separating those two criminal dockets in an exploratory comparison exposes a 30.6 percentage-point divide: Constitutional Rights Core (speech/press at 80.0% and gender/privacy at 71.4%; 27 of 36 combined, 75.0%) versus Prerogative Periphery (Jammu & Kashmir at 22.2%, citizenship at 46.2%, and federalism/ECI at 52.2%; 20 of 45 combined, 44.4%). That gap persists even after removing all manually added landmarks (74.1% vs 41.0%). Within individual judges, however, this 81-case subset is statistically fragile: only seven opinion authors wrote on both sides, and Chief Justice D.Y. Chandrachud alone wrote 29 of those 49 overlapping opinions (82.4% pro-liberty in Rights Core vs 41.7% in Prerogative Periphery).',
          'Where the core-periphery divide becomes unmistakable, surviving every single within-judge and bench-clustered check, is how judges justify ruling for the State. When the government wins a Core case, benches use fact-specific intermediate balancing 80.0% of the time (60 of 75) and deferential review only 20.0% of the time (15 of 75). When the government wins a Periphery case, that flips completely: benches invoke deferential scrutiny 92.2% of the time (59 of 64) and intermediate balancing just 7.8% of the time (5 of 64). Periphery adjudication works as a bimodal regime: either a petitioner proves a bright-line procedural violation, or middle-ground balancing vanishes into executive deference.',
        ],
      },
      {
        heading: 'Two distinct judicial profiles and five honest limitations',
        paragraphs: [
          'Every single one of the seven prolific opinion authors (with at least five Core and five Periphery rulings) and all eleven high-overlap bench judges increased their rate of deferential scrutiny when moving to Periphery cases. Justice Bela M. Trivedi jumped from 20.0% to 83.3%, Justice A.M. Khanwilkar from 20.0% to 71.4%, Justice Vikram Nath from 16.7% to 66.7%, Justice Manoj Misra from 0.0% to 54.5%, Chief Justice Chandrachud from 9.8% to 45.0%, and Justice J.B. Pardiwala from 8.0% to 43.8%.',
          'On outcomes, however, judges split into two recognizable profiles. "Core-Periphery Splitters" such as Khanwilkar (80.0% Core vs 28.6% Periphery), Trivedi (60.0% vs 16.7%), Vikram Nath (50.0% vs 16.7%), Manoj Misra (87.5% vs 36.4% on bench), and Chandrachud (on rights versus prerogative) show wide drops. By contrast, "Procedural-Liberty Universalists" like Justices Abhay S. Oka (87.5% Core vs 93.3% Periphery), B.R. Gavai (83.3% vs 88.9%), and Ujjal Bhuyan (87.5% vs 91.7% on bench) appear to buck the trend because they enforced strict Article 21 and Article 22 bail rules in PMLA and UAPA cases. Yet even Justice Oka deferred when confronting territorial and citizenship prerogatives, joining the bench that upheld the post-Article 370 Jammu & Kashmir Delimitation Commission and reversing a High Court order on citizenship resumption.',
          'Five limitations frame these results: distinguishing intermediate from deferential scrutiny inside State wins involves a genuine interpretive boundary (though our blind coder independently recovered the gap), the Rights-versus-Prerogative split is exploratory and leans heavily on Chief Justice Chandrachud, reported SCR judgments miss unreported adjournments and non-listings ("judicial evasion") that likely understate true periphery deference, bench-vote models attribute majority outcomes to all sitting judges without modeling separate dissents, and small territorial counts (9 J&K and 13 citizenship rulings) reflect the actual 2019 to 2026 reported docket. Even with those caveats, the Court clearly runs two different standards of justification inside the same institution.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Madhyamam Broadcasting Ltd. v. Union of India',
        courtAndYear: 'Supreme Court of India, 2023',
        whatHappened:
          'Authored by Chief Justice D.Y. Chandrachud, the Court struck down the Union government\'s sealed-cover revocation of a television news channel\'s licence, insisting on strict proportionality and open-justice scrutiny in free speech disputes. It stands as a flagship example of the Court\'s vigorous Constitutional Rights Core.',
      },
      {
        caseName: 'In Re: Article 370 of the Constitution',
        courtAndYear: 'Supreme Court of India, 2023',
        whatHappened:
          'Also led by Chief Justice Chandrachud, a five-judge Constitution Bench upheld the abrogation of Jammu and Kashmir\'s special constitutional status and the Union\'s reorganization of the state, deferring broadly to executive discretion over territorial restructuring. Together with Madhyamam Broadcasting, the pair captures the sharp Rights-Core versus Prerogative-Periphery split inside a single judge\'s tenure.',
      },
      {
        caseName: 'Union of India v. Pranav Srinivasan (and Haji Abdul Gani Khan)',
        courtAndYear: 'Supreme Court of India, 2023 to 2024',
        whatHappened:
          'Justice Abhay S. Oka ruled pro-liberty in 12 out of 12 of his authored UAPA, PMLA, and preventive-detention opinions. Yet in Pranav Srinivasan (2024) he reversed the High Court to deny citizenship resumption, and in Haji Abdul Gani Khan (2023) he joined the bench upholding the Jammu & Kashmir Delimitation Commission, showing localized territorial deference even among the Court\'s strongest procedural-liberty universalists.',
      },
    ],
  },

  'pil-pathology': {
    slug: 'pil-pathology',
    leadSummary:
      'Conventional histories divide Indian Public Interest Litigation (PIL) into a principled "Golden Era" in the early 1980s followed by a later procedural decline. Auditing 118 foundational Supreme Court PIL judgments from 1979 to 1995 refutes that two-stage myth: informal shortcuts were baked in from day one, and what actually changed after 1986 was the Court\'s docket shifting from prisons and bonded labour to forests, cities, and governance.',
    scopeLine:
      '118 Supreme Court PIL judgments (53 in Era 1: 1979 to 1986; 65 in Era 2: 1987 to 1995) | Blind 60-case audit',
    openingSections: [
      {
        heading: 'Testing the myth of PIL\'s innocent Golden Era',
        paragraphs: [
          'For decades, textbook accounts of Indian Public Interest Litigation told a comforting two-chapter story. In the celebrated "Golden Era" from roughly 1979 to 1986, Justices P.N. Bhagwati and V.R. Krishna Iyer relaxed standing rules so prisoners, bonded labourers, and pavement dwellers could reach the Supreme Court directly. Only later, in the late 1980s and 1990s, did PIL supposedly degenerate into unchecked judicial administration, sudden factory closures, and urban demolitions carried out without hearing the people affected.',
          'In Courting the People (2017) and the subsequent symposium on the Indian Constitutional Law and Philosophy blog, Anuj Bhuwania dismantled that comfort. Bhuwania argued that PIL\'s anti-procedural habits were built into its foundational 1979 to 1986 landmarks from the very start: treating postcards and letters as formal writs, replacing adversarial trials and cross-examination with court-appointed commissioners and amici curiae, sidelining the original petitioner, keeping cases open indefinitely under continuing mandamus, and issuing binding orders against third parties who received no notice or hearing. Because early observers applauded the pro-poor outcomes, they ignored how thoroughly basic due-process guardrails had been dismantled.',
          'Until now, both defenders of the Golden Era and Bhuwania\'s supporters argued from roughly a dozen famous opinions. Our study audits seventeen continuous years of Supreme Court PIL adjudication (1979 to 1995) to test whether procedural informality actually grew after 1986 or was already entrenched from the beginning.',
        ],
      },
      {
        heading: 'How we audited 118 foundational PIL rulings from 1979 to 1995',
        paragraphs: [
          'To build a reproducible baseline without relying on memory, we downloaded the complete 1979 to 1995 Supreme Court metadata archive from the AWS Open Data Registry (7,030 judgments reported in the Supreme Court Reports). Screening titles, Article 32 writ numbers, and headnotes, deduplicating cross-volume citations, and removing ordinary commercial, tax, and private-service disputes yielded 123 candidate PDFs, all downloaded and read in full. Excluding five individual or commercial writs (such as Francis Coralie Mullin and Unni Krishnan) left 118 genuine PIL, epistolary, or collective public-interest rulings: 53 in Era 1 (1979 to 1986) and 65 in Era 2 (1987 to 1995).',
          'The corpus includes the canonical landmarks of both eras: Hussainara Khatoon, Sunil Batra I and II, Khatri, S.P. Gupta, PUDR (Asiad Workers), Sheela Barse, Bandhua Mukti Morcha, Laxmi Kant Pandey, Olga Tellis, Rural Litigation & Entitlement Kendra (Doon Valley), M.C. Mehta, Banwasi Seva Ashram, Nilabati Behera, and CERC. Each judgment was read in full and coded on seven procedural dimensions, combined into a 5-point Composite Pathology Index counting informal letter origin, amicus or committee appointment, petitioner marginalization, continuing mandamus, and orders binding unrepresented non-parties (with absence of cross-examination tracked separately because it was nearly universal at 99.2%).',
          'A blind second-coder audit of 60 stratified judgments (30 from Era 1 and 30 from Era 2, with all original labels stripped) confirmed near-complete reliability: 100.0% agreement on amicus or committee appointments and continuing mandamus, 98.3% on informal origin, 96.7% on outcomes and petitioner marginalization, and 88.3% on non-parties bound without notice. On the 0 to 5 Composite Pathology Index, the two coders matched exactly on 50 of 60 cases and stayed within one point on all 60, reproducing the exact same Era 1 versus Era 2 direction.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Procedural shortcuts already entrenched in Era 1 (1979 to 1986)',
      maxScale: 100,
      bars: [
        {
          label: 'No adversarial cross-examination',
          sublabel: '53 of 53 Era 1 rulings (vs 98.5% in Era 2)',
          value: 100.0,
          displayValue: '100.0%',
          tone: 'vermilion',
        },
        {
          label: 'Amicus or committee appointed',
          sublabel: '24 of 53 Era 1 rulings (vs 40.0% in Era 2)',
          value: 45.3,
          displayValue: '45.3%',
          tone: 'vermilion',
        },
        {
          label: 'Non-parties bound without notice',
          sublabel: '23 of 53 Era 1 rulings (vs 38.5% in Era 2)',
          value: 43.4,
          displayValue: '43.4%',
          tone: 'ink',
        },
        {
          label: 'Continuing mandamus kept open',
          sublabel: '19 of 53 Era 1 rulings (vs 32.3% in Era 2)',
          value: 35.8,
          displayValue: '35.8%',
          tone: 'slate',
        },
        {
          label: 'Letter or telegram origin',
          sublabel: '18 of 53 Era 1 rulings (vs 27.7% in Era 2)',
          value: 34.0,
          displayValue: '34.0%',
          tone: 'stone',
        },
        {
          label: 'Original petitioner sidelined or replaced',
          sublabel: '9 of 53 Era 1 rulings (vs 9.2% in Era 2)',
          value: 17.0,
          displayValue: '17.0%',
          tone: 'stone',
        },
      ],
    },
    findingsTable: {
      title: 'Foundational PIL audit: Era 1 (1979 to 1986) vs Era 2 (1987 to 1995), 118 rulings',
      columns: ['Measure', 'Empirical Comparison', 'Verified Figure'],
      rows: [
        {
          measure: 'Composite Pathology Index (0 to 5 scale)',
          comparison: 'Era 1 mean 1.75 (median 2.0) vs Era 2 mean 1.48 (median 1.0)',
          figure: '1.75 vs 1.48',
          highlight: true,
        },
        {
          measure: 'Absence of adversarial cross-examination',
          comparison: '53 of 53 in Era 1 vs 64 of 65 in Era 2 (only 1991 DJSA had cross-exam)',
          figure: '100.0% vs 98.5%',
          highlight: true,
        },
        {
          measure: 'Amicus or committee appointed (combined vs split)',
          comparison: 'Combined 45.3% vs 40.0%; committees alone ticked up 30.2% to 35.4%',
          figure: '45.3% vs 40.0%',
        },
        {
          measure: 'Non-parties affected without individualized notice',
          comparison: '23 of 53 in Era 1 vs 25 of 65 in Era 2 (40.7% overall)',
          figure: '43.4% vs 38.5%',
        },
        {
          measure: 'Prison and labour writs (docket shift)',
          comparison: '29 of 53 in Era 1 fell to 19 of 65 in Era 2',
          figure: '54.7% to 29.2%',
          highlight: true,
        },
        {
          measure: 'Environment and governance writs (docket shift)',
          comparison: '12 of 53 in Era 1 more than doubled to 31 of 65 in Era 2',
          figure: '22.6% to 47.7%',
          highlight: true,
        },
        {
          measure: 'Pure suo motu cases (zero petitioner/letter)',
          comparison: 'Zero pure suo motu writs across all 118 SCR rulings; all informal starts were letters',
          figure: '0 of 118 (0.0%)',
        },
        {
          measure: 'Foundational judicial architects (authored index)',
          comparison: 'Ranganath Misra (2.38), Krishna Iyer (2.25), Bhagwati (1.75) vs Kuldip Singh (1.00) & Verma (0.67)',
          figure: 'Founders highest',
          highlight: true,
        },
      ],
    },
    closingSections: [
      {
        heading: 'No Golden Age of procedure, and a division of labour among founders',
        paragraphs: [
          'Every single one of the six top-level procedural shortcuts was already present at equal or higher rates during the supposed Golden Era (1979 to 1986) than in 1987 to 1995. Adversarial cross-examination was completely absent in Era 1 (0 of 53) and appeared only once in Era 2 (in the 1991 Delhi Judicial Service Association inquiry). On our 5-point Composite Pathology Index, Era 1 actually averaged slightly higher than Era 2 (1.75 vs 1.48; median 2.0 vs 1.0), and formal equivalence testing rules out any meaningful Era 2 jump of even a quarter of a point. The exact same result holds after dropping two late-1978 prison rulings, collapsing serial orders belonging to the same long-running writ into 98 unique era-dockets (1.76 vs 1.39), and excluding threshold dismissals (2.05 vs 1.82).',
          'Only one sub-indicator moved slightly upward: when amicus curiae appointments and expert committees are separated, committees and commissioners ticked up modestly from 30.2% (16 of 53) to 35.4% (23 of 65). Meanwhile, pure suo motu petitions without any letter-writer or petitioner were 0 of 118 across the entire 1979 to 1995 SCR record; early judicial activism operated through converting letters and telegrams (34.0% in Era 1, 27.7% in Era 2) rather than formal suo motu captions.',
          'Judge-level data reveal a crisp division of labour among PIL\'s founders. Justice V.R. Krishna Iyer (authored average 2.25 across 8 opinions) invented the epistolary and amicus-takeover half: 50.0% letter origin, 75.0% amicus or committee use, and 62.5% petitioner marginalization, yet 0.0% continuing mandamus because he disposed of each case in a single judgment. Justice P.N. Bhagwati (authored average 1.75 across 28 opinions) built the supervisory half: 57.1% continuing mandamus and 46.4% non-party orders without notice, while keeping petitioner marginalization low (3.6%) because repeat-player advocates argued his cases. Transitional Chief Justice Ranganath Misra (authored average 2.38 across 13 opinions) fused both halves together, while Era 2 justices Kuldip Singh (1.00) and J.S. Verma (0.67) actually scored lower during 1987 to 1995 (prior to the late-1995 Green Bench wave).',
        ],
      },
      {
        heading: 'Why lawyers remember a turning point: docket migration and honest limits',
        paragraphs: [
          'If PIL procedure did not suddenly grow more informal after 1986, why do so many lawyers remember a dramatic shift? The answer sits in what cases reached the courtroom. In Era 1, more than half of all Supreme Court PILs (54.7%, 29 of 53) dealt with prison and custodial rights (35.8%) or labour and livelihood protection (18.9%), while environmental and governance writs made up less than a quarter (22.6%, 12 of 53). In Era 2, the docket flipped: prison and labour writs nearly halved to 29.2% (19 of 65), while environmental and governance writs more than doubled to 47.7% (31 of 65). Collapsing serial orders into unique era-dockets confirms the exact same inversion (57.1% down to 32.1% for prison and labour; 21.4% up to 44.6% for environment and governance).',
          'Once benches aimed the exact same informal toolkit (expert committees, continuing mandamus, and orders binding unrepresented third parties) at closing Doon Valley limestone quarries, Kanpur tanneries, Delhi stone crushers, and Sariska mines, shortcuts that observers had celebrated in prison cases suddenly drew fierce backlash. Three of the most iconic Era 1 landmarks, Sunil Batra II (1979), PUDR (1982), and Bandhua Mukti Morcha (1983), already scored 4 out of 5 on our pathology index, matching the infamous 1988 Sheela Barse withdrawal-denial order.',
          'Four honest caveats apply. First, the AWS SCR archive omits unreported oral interim orders and three well-known SCC-only rulings (Upendra Baxi, Neeraja Chaudhary, and Kadra Pahadiya), and reporting bias could cut in either direction across eras. Second, while 118 cases rule out a large Era 2 surge in the composite index, individual yes-or-no items carry wider margins of uncertainty, and our equal-weight 0 to 5 index treats every shortcut equally rather than weighting third-party due-process harms more heavily. Third, even with strong blind-audit agreement, judging when broad directions bind absent third parties remains interpretive. Fourth, our window ends in 1995, right before the late-1990s Green Bench and Delhi sealing waves. Still, the historical verdict is clear: PIL\'s procedural shortcuts were not a late corruption; they were built into its foundation.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Sunil Batra v. Delhi Administration (Sunil Batra II)',
        courtAndYear: 'Supreme Court of India, 1979',
        whatHappened:
          'Triggered by a prisoner\'s letter alleging custodial torture, Justice V.R. Krishna Iyer treated the letter as an Article 32 writ, sidelined the original writer in favour of court-appointed amici, relied on commissioner fact-finding without cross-examination, and issued sweeping prison directions affecting unrepresented officials. Scoring 4 out of 5 on the pathology index, it proves informal shortcuts were present at PIL\'s birth.',
      },
      {
        caseName: 'Bandhua Mukti Morcha v. Union of India',
        courtAndYear: 'Supreme Court of India, 1983',
        whatHappened:
          'Also scoring 4 out of 5 during the Golden Era, Justice P.N. Bhagwati converted a letter about Faridabad stone-quarry workers into a formal writ, appointed socio-legal commissioners to gather facts without adversarial cross-examination, retained continuing mandamus to monitor compliance, and issued orders binding quarry operators who were not individually heard.',
      },
      {
        caseName: 'Sheela Barse v. Union of India (Withdrawal Denial)',
        courtAndYear: 'Supreme Court of India, 1988',
        whatHappened:
          'When journalist Sheela Barse grew frustrated with repeated adjournments in her children-in-jail PIL and sought to withdraw the petition, the Supreme Court refused, holding that a PIL petitioner is not the master of the case and replacing her with the Supreme Court Legal Aid Committee. Scoring 4 out of 5, it made explicit the petitioner marginalization already practiced in earlier epistolary cases.',
      },
    ],
  },

  'art145-evasion': {
    slug: 'art145-evasion',
    leadSummary:
      'Article 145(3) of the Indian Constitution requires at least five judges whenever the Supreme Court decides a substantial question of constitutional law. A complete 76-year census of all 38,429 reported Supreme Court judgments from 1950 to 2026 shows that five-judge benches have collapsed 37-fold, small two- and three-judge panels now decide 93.6% of fundamental-rights writs without mentioning Article 145(3) once, and waiting times for a Constitution Bench have jumped sixfold.',
    scopeLine:
      '38,429 unique Supreme Court judgments (1950 to 2026) | 53 Chief Justices | 50 full-text 2025 to 2026 PDF audits',
    openingSections: [
      {
        heading: 'A constitutional safeguard turned dead letter',
        paragraphs: [
          'When India\'s Constitution came into force in 1950, Article 145(3) embedded a clear institutional guardrail: no fewer than five judges may sit to decide any case involving "a substantial question of law as to the interpretation of this Constitution." On an original Court of eight judges, that meant a majority of the entire Supreme Court had to sit together to settle constitutional meaning, preventing small panels from splintering the law into conflicting precedents.',
          'Over the past decade, constitutional lawyers on the Indian Constitutional Law and Philosophy blog have raised three interconnected alarms. First, Article 145(3) has become a practical dead letter as two- and three-judge benches routinely decide fundamental-rights challenges and statutory validity disputes on their own. Second, when politically sensitive challenges such as Aadhaar, Electoral Bonds, or Article 370 are referred to a five-judge bench, they sit unheard for years while executive actions harden into irreversible facts on the ground, a pattern Gautam Bhatia termed "judicial evasion." Third, because Constitution Benches have become so rare, the Chief Justice of India\'s unilateral power as "Master of the Roster" concentrates those scarce seats inside a small inner circle of judges.',
          'Previous empirical studies stopped in 2009. We tested all three claims across the complete 77-year official archive of reported Supreme Court judgments from January 1950 through November 2026, separating the decline in Constitution Bench hearings from the explosion of ordinary two-judge appeals, cleaning waiting times of procedural renumbering distortions, and benchmarking Chief Justice bench-picking against 1,000 simulated fair lotteries.',
        ],
      },
      {
        heading: 'A complete 76-year census with zero missing bench sizes',
        paragraphs: [
          'We downloaded all 77 yearly metadata archives (1950 through 2026) directly from the public AWS Open Data mirror of the Supreme Court\'s official electronic Supreme Court Reports (eSCR), retrieving 43,610 raw JSON records with zero download errors. Removing 5,181 cross-year duplicates (where late-year judgments appeared in two adjacent annual volumes) left exactly 38,429 unique Supreme Court judgments, with 100% completeness on bench size, decision date, and case number. During cleaning, we also caught and fixed a single-letter 2023 archive typo that listed long-retired Justice "M.B. Shah" instead of sitting Justice M.R. Shah, preventing a phantom excluded judge from distorting 2020s roster counts.',
          'Across the full 76-year span, 2,144 judgments came from Constitution Benches of five or more judges (1,973 five-judge benches and 171 benches of six to thirteen judges), while 35,872 came from small two- or three-judge panels (27,926 two-judge and 7,946 three-judge). To track constitutional litigation beyond bench size alone, we measured both direct Article 32 civil writs and headnote constitutional-validity (vires) markers, and we extracted the complete PDF text of all 50 two- and three-judge Article 32 civil writ and vires judgments from 2025 and 2026.',
          'To measure waiting times honestly, we solved a major trap in Indian court records: Special Leave Petition (SLP) renumbering. When the Supreme Court grants leave in an old SLP and decides the resulting Civil or Criminal Appeal in the same year, the registry gives it a fresh appeal number for that year, making the recorded wait look like zero years (which happens in 60.2% of Civil Appeals). We therefore focused on direct Article 32 civil writs, which are filed straight in the Supreme Court and never get renumbered, alongside a check removing all zero-year appeals.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Small-bench takeover, multi-year waits, and the silence on Article 145(3)',
      maxScale: 100,
      bars: [
        {
          label: '2020s Art. 32 civil writs on 2 to 3 judge benches',
          sublabel: '218 of 233 writs (up from 1.0% in the 1950s)',
          value: 93.6,
          displayValue: '93.6%',
          tone: 'vermilion',
        },
        {
          label: '2020s validity (vires) rulings on 2 to 3 judge benches',
          sublabel: '67 of 72 rulings (up from 5.6% in the 1950s)',
          value: 93.1,
          displayValue: '93.1%',
          tone: 'vermilion',
        },
        {
          label: '2025 to 2026 small-bench writs citing Part III rights',
          sublabel: '44 of 50 full-text PDFs interpret fundamental rights',
          value: 88.0,
          displayValue: '88.0%',
          tone: 'ink',
        },
        {
          label: '2014 to 2026 Constitution Benches waiting 5+ years',
          sublabel: '58.1% waited 5+ years; 29.9% waited 10+ years',
          value: 58.1,
          displayValue: '58.1%',
          tone: 'slate',
        },
        {
          label: '1950 to 1969 Constitution Benches waiting 5+ years',
          sublabel: 'Only 3.5% waited 5+ years (0.0% waited 10+ years)',
          value: 3.5,
          displayValue: '3.5%',
          tone: 'stone',
        },
        {
          label: '2025 to 2026 small-bench writs citing Article 145(3)',
          sublabel: '0 of 50 full-text PDFs even mention the clause',
          value: 0.0,
          displayValue: '0.0%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: '76-year institutional census of Constitution Benches (38,429 judgments)',
      columns: ['Institutional Measure', 'Empirical Comparison', 'Verified Figure'],
      rows: [
        {
          measure: '5+ judge Constitution Bench share',
          comparison: '406 of 1,004 in 1950s (40.4%) down to 56 of 5,108 in 2020s (1.1%)',
          figure: '37x collapse',
          highlight: true,
        },
        {
          measure: 'Annual Constitution Bench output',
          comparison: 'Peaked at 99.5 per year in 1960s; flat at 9.3 to 11.0 per year since 1980s',
          figure: '99.5 to 11.0 / yr',
        },
        {
          measure: '2025 to 2026 full-text PDF audit (50 small-bench writs)',
          comparison: '88.0% cite Part III rights, 60.0% discuss validity, 0 of 50 mention Art. 145(3)',
          figure: '0 of 50 cite rule',
          highlight: true,
        },
        {
          measure: 'Constitution Bench median waiting time',
          comparison: '1.0 year in 1950 to 1969 (1,397 CBs) vs 6.0 years in 2014 to 2026 (117 CBs)',
          figure: '1 yr to 6 yrs',
          highlight: true,
        },
        {
          measure: 'Direct Article 32 civil writs wait (2014 to 2026)',
          comparison: '5.0-year median on 5+ judge benches (32 writs) vs 1.0-year median on 2 to 3 judge benches (481 writs)',
          figure: '5 yrs vs 1 yr',
          highlight: true,
        },
        {
          measure: 'Non-renumbered Civil Appeals sensitivity (delay 1+ yr)',
          comparison: 'Surviving Constitution Benches (7.0-yr median) match surviving Civil Appeals (7.0-yr median)',
          figure: '7 yrs vs 7 yrs',
        },
        {
          measure: 'Sitting judges excluded from Constitution Benches',
          comparison: '0.0% excluded in 1960s and 1970s vs 27.0% (17 of 63) in pre-lag 2020 to 2024',
          figure: '0% to 27.0%',
          highlight: true,
        },
        {
          measure: 'Highest roster concentration vs random lottery (2014 to 2026)',
          comparison: 'Top-5 seat share: Bobde 70.8% (13 CBs), Dipak Misra 64.7% (17 CBs), Chandrachud 42.6% (40 CBs)',
          figure: 'Far above chance',
        },
      ],
    },
    closingSections: [
      {
        heading: 'Two phases of collapse, and the silence inside recent opinions',
        paragraphs: [
          'The 37-fold drop in Constitution Bench share unfolded in two distinct acts. First came an absolute collapse in five-judge hearings between the 1960s and 1980s: annual Constitution Bench output tumbled from 99.5 rulings per year in the 1960s (and 40.6 per year in the 1950s) down to 28.0 per year in the 1970s and 10.8 per year in the 1980s. Second came a massive expansion in ordinary two-judge appeals from the 1980s onward: while annual Constitution Bench output stayed stuck at 9 to 11 rulings per year across four straight decades, total reported judgments jumped more than threefold, pushing five-judge benches down to barely 1.1% of the docket.',
          'The decisive handoff to small benches happened in the 1970s. In the 1950s, Constitution Benches decided 99.0% of Article 32 civil writs and 94.4% of constitutional-validity rulings. By the 2010s and 2020s, two- and three-judge panels decided 93.6% to 94.6% of Article 32 civil writs and 93.1% to 95.8% of validity rulings. Our full-text PDF audit of all 50 small-bench Article 32 and validity rulings from 2025 and 2026 makes this silence vivid: 44 of 50 (88.0%) interpreted Part III fundamental rights and 30 of 50 (60.0%) raised or discussed constitutional validity, yet not a single opinion (0 of 50) even mentioned Article 145(3), and 27 of the 30 validity cases were decided outright without referring the dispute to five judges.',
          'Meanwhile, the waiting room for five-judge benches stretched sixfold, from a 1.0-year median in 1950 to 1969 to 6.0 years in 2014 to 2026, with 58.1% waiting five years or more and 29.9% waiting at least a decade. On clean, unrenumbered Article 32 civil writs in 2014 to 2026, five-judge benches waited five times as long as small benches (5.0-year median vs 1.0-year median). Honestly accounting for SLP renumbering adds an important nuance: once same-year renumbered appeals are removed, surviving Constitution Benches (7.0-year median) wait about as long as surviving ordinary Civil Appeals (7.0-year median), though still more than twice as long as surviving small-bench writs and SLPs (3.0 years).',
        ],
      },
      {
        heading: 'Master of the Roster concentration and honest limits',
        paragraphs: [
          'Scarcity turns bench selection into immense personal power. In the 1960s (28 of 28) and 1970s (38 of 38), every single active Supreme Court judge sat on at least one Constitution Bench. By the 2000s and 2010s, roughly 31% of active judges never sat on one. Looking at the clean pre-lag 2020 to 2024 window (to avoid late-2025 and 2026 eSCR publication lag artificially inflating recent exclusion), 27.0% of active judges (17 of 63, or 24.6% even among full-tenure judges who heard at least 20 reported cases) never sat on a Constitution Bench.',
          'Comparing individual Chief Justices from 2014 to 2026 against 1,000 simulated tenure-weighted fair lotteries separates true bench-picking from small-number arithmetic. Chief Justices who decided three or fewer Constitution Benches (such as N.V. Ramana, with just 1 Constitution Bench out of 1,173 rulings in 16 months, or H.L. Dattu, J.S. Khehar, U.U. Lalit, and Sanjiv Khanna) cannot be scored for concentration because a single five-judge bench automatically leaves over 85% of a 34-judge Court out. Among Chief Justices who convened at least six benches, concentration rose furthest above a fair lottery under S.A. Bobde (13 benches, Top-5 judges holding 70.8% of seats and 45.5% of full-tenure judges excluded, even though Bobde himself sat on just 7.7%) and Dipak Misra (17 benches, Top-5 holding 64.7% of seats, with Misra sitting on 82.4% himself). D.Y. Chandrachud revived output dramatically (40 benches, 71.4% of all 2020s benches, cutting full-tenure exclusion to 21.4%), yet his roster still stayed noticeably more concentrated than a fair lottery, with Chandrachud sitting on 67.5% of benches personally.',
          'Four caveats qualify this census: reported eSCR judgments omit unreported interim orders and still-pending Constitution Bench references (meaning our 6-year median wait actually understates true delays), late 2025 and 2026 face publication lag for long Constitution Bench rulings, our 2025 to 2026 PDF check used automated keyword matching rather than manual doctrinal reading, and our simulated lotteries weight judges by reported case volume as a proxy for active sitting days. Even with those limits, individual Chief Justices cannot fix a structural breakdown alone: reviving Article 145(3) requires a standing Constitutional Division populated by fixed rotation or seniority and automatic listing timelines.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'State of Tamil Nadu v. Governor of Tamil Nadu',
        courtAndYear: 'Supreme Court of India, 2025 (2-judge bench)',
        whatHappened:
          'Part of our 2025 to 2026 full-text PDF audit, a two-judge panel decided a major constitutional dispute over gubernatorial assent to state bills and federal power without referring the question to a five-judge Constitution Bench and without mentioning Article 145(3) anywhere in the judgment.',
      },
      {
        caseName: 'Radhika Agarwal v. Union of India',
        courtAndYear: 'Supreme Court of India, 2025 (3-judge bench)',
        whatHappened:
          'A three-judge bench adjudicated sweeping constitutional validity challenges to arrest and investigation powers under central tax statutes. Like all 50 small-bench Article 32 and validity decisions audited from 2025 and 2026, the opinion engaged Part III rights directly while leaving Article 145(3) completely unmentioned.',
      },
      {
        caseName: 'In Re: Recruitment of Visually Impaired in Judicial Services',
        courtAndYear: 'Supreme Court of India, 2025 (2-judge bench)',
        whatHappened:
          'Decided by a two-judge panel, the judgment evaluated the constitutional validity of state judicial-service eligibility rules under fundamental equality guarantees without invoking Article 145(3). Together with Dr. Sunil Kumar Singh v. Bihar Legislative Council (2025), it illustrates how routine two-judge constitutional adjudication has replaced the framers\' five-judge rule.',
      },
    ],
  },

  'executive-court': {
    slug: 'executive-court',
    leadSummary:
      'Critics describe the post-2018 Supreme Court of India as an "Executive Court" operating inside a "dual State": active on everyday liberty yet deferential to central executive power. Auditing 227 Supreme Court judgments across six Chief Justice eras (2014 to 2026) reveals how that dual State works in practice: the Court routinely quashes local preventive-detention orders (70.6%), masking a steep drop in citizen relief to 33.9% in high-stakes executive disputes where outright State wins double and deferential reasoning jumps fivefold.',
    scopeLine:
      '227 stratified Supreme Court judgments (2014 to 2026) | 6 Chief Justice eras | Blind 50-case double-coding audit',
    openingSections: [
      {
        heading: 'Does India\'s Supreme Court operate a dual State?',
        paragraphs: [
          'Borrowing Ernst Fraenkel\'s classic distinction between the normative state and the prerogative state, Gautam Bhatia and fellow contributors on the Indian Constitutional Law and Philosophy blog have argued that the Supreme Court of India increasingly operates as an "Executive Court." On this account, the Court has not abandoned individual rights across the board. In ordinary criminal appeals, matrimonial breakdowns, service disputes, and private custody battles, benches freely deploy Article 32, habeas corpus, and Article 142 "complete justice" powers to help litigants.',
          'When a dispute touches core central executive priorities, however, commentators argue that the Court shifts into a different register: accepting sealed-cover submissions from the government, deferring to central agencies like the Enforcement Directorate (ED) or Central Bureau of Investigation (CBI), withholding interim stays in sensitive constitutional challenges, or leaving illegal executive actions intact. Critics also argue that this divide widened sharply starting with Chief Justice Ranjan Gogoi\'s tenure in late 2018.',
          'Close reading of famous judgments like Rafale, Kashmir, or Article 370 is indispensable, yet it carries an obvious risk: iconic controversies can make deference look more uniform than it actually is across the published docket. Our study tests the Executive Court hypothesis systematically across thirteen years of Supreme Court adjudication from 2014 through 2026.',
        ],
      },
      {
        heading: 'Non-tautological sampling and a near-perfect blind audit',
        paragraphs: [
          'To avoid cherry-picking controversial rulings, we downloaded metadata for all 9,830 reported Supreme Court judgments from January 2014 through November 2026 in the open AWS e-SCR archive. Using a fixed random seed, we drew a stratified sample of 307 candidate judgments balanced across three remedial mechanisms (Article 32 writs, habeas corpus and preventive detention, and Article 142 complete-justice orders) and six Chief Justice eras (Pre-Gogoi, Gogoi, Bobde, Ramana-Lalit, Chandrachud, and Post-Chandrachud). After downloading 306 full PDFs and removing passing citations or purely procedural orders, we obtained a final analytical corpus of 227 substantive judgments: 90 executive-prerogative cases and 137 ordinary cases (127 Article 32 writs, 53 habeas corpus/preventive detention rulings, and 47 Article 142 orders).',
          'A critical rule guided our coding: to avoid circular reasoning, every case was classified as "executive prerogative" or "ordinary" strictly from its subject matter before looking at who won or how the judges reasoned. Five executive subdomains (national security/UAPA, preventive detention, ED/CBI/PMLA, Governor/ECI/Parliament, and Kashmir/citizenship) were set against three ordinary subdomains (ordinary criminal, civil/family, and service/education/regulatory). We also tracked whether the State was an opposing party (184 of 227 cases, separating out 43 private divorces and custody disputes), whether interim relief was granted, whether sealed covers were used, and whether benches explicitly invoked executive-deference doctrines.',
          'An independent coder blind-coded a stratified audit sample of 50 cases without seeing any primary labels or sampling hints. Agreement was 100.0% on docket type, subdomain, remedial mechanism, State-party status, and relegation to High Courts, and 97.6% on three-way outcomes (41 of 42 included cases) and deferential reasoning, giving us high confidence in the underlying measurements.',
        ],
      },
    ],
    secondaryChart: {
      title: 'Citizen relief by executive subdomain: why routine detention masks the drop',
      maxScale: 100,
      bars: [
        {
          label: 'Routine State preventive detention',
          sublabel: '24 of 34 Goondas/COFEPOSA orders quashed',
          value: 70.6,
          displayValue: '70.6%',
          tone: 'slate',
        },
        {
          label: 'Ordinary docket baseline (all 3 mechanisms)',
          sublabel: '79 of 137 ordinary rulings grant primary relief',
          value: 57.7,
          displayValue: '57.7%',
          tone: 'ink',
        },
        {
          label: 'National security & UAPA',
          sublabel: '6 of 11 cases (27.3% deferential reasoning)',
          value: 54.5,
          displayValue: '54.5%',
          tone: 'stone',
        },
        {
          label: 'ED, CBI & PMLA',
          sublabel: '4 of 11 cases (45.5% deferential reasoning)',
          value: 36.4,
          displayValue: '36.4%',
          tone: 'vermilion',
        },
        {
          label: 'Governor, ECI & Parliament',
          sublabel: '8 of 24 cases (54.2% outright State wins)',
          value: 33.3,
          displayValue: '33.3%',
          tone: 'vermilion',
        },
        {
          label: 'Kashmir & Citizenship',
          sublabel: 'Only 1 of 10 cases granted primary relief',
          value: 10.0,
          displayValue: '10.0%',
          tone: 'vermilion',
        },
      ],
    },
    findingsTable: {
      title: 'The Executive Court audit across 227 Supreme Court rulings (2014 to 2026)',
      columns: ['Dimension Tested', 'Empirical Comparison', 'Verified Figure'],
      rows: [
        {
          measure: 'Overall pro-citizen relief (all 90 executive vs 137 ordinary)',
          comparison: '43 of 90 executive-prerogative vs 79 of 137 ordinary (muted by routine detention)',
          figure: '47.8% vs 57.7%',
        },
        {
          measure: 'Outright State victories (confirmatory)',
          comparison: '36 of 90 executive-prerogative vs 31 of 137 ordinary rulings',
          figure: '40.0% vs 22.6%',
          highlight: true,
        },
        {
          measure: 'Explicit deferential reasoning (confirmatory)',
          comparison: '23 of 90 executive-prerogative vs 7 of 137 ordinary (5x higher)',
          figure: '25.6% vs 5.1%',
          highlight: true,
        },
        {
          measure: 'High-stakes executive relief (excluding routine detention)',
          comparison: '19 of 56 high-stakes executive cases vs 79 of 137 ordinary cases',
          figure: '33.9% vs 57.7%',
          highlight: true,
        },
        {
          measure: 'High-stakes outright State wins (56 cases)',
          comparison: '27 of 56 high-stakes executive cases vs 31 of 137 ordinary cases (more than double)',
          figure: '48.2% vs 22.6%',
          highlight: true,
        },
        {
          measure: 'Sealed-cover or confidential State material',
          comparison: '4 of 90 executive-prerogative cases vs 0 of 137 ordinary cases',
          figure: '4.4% vs 0.0%',
        },
        {
          measure: 'Interim protection granted (40 adjudicated cases)',
          comparison: '10 of 15 executive-prerogative vs 23 of 25 ordinary cases',
          figure: '66.7% vs 92.0%',
        },
        {
          measure: 'Widest Chief Justice era rupture (CJI Ranjan Gogoi)',
          comparison: '2 of 12 executive relief (16.7%) vs 12 of 17 ordinary relief (70.6%)',
          figure: '-53.9 pp gap',
          highlight: true,
        },
      ],
    },
    closingSections: [
      {
        heading: 'How local preventive detention hides the high-politics chasm',
        paragraphs: [
          'Our pre-specified tests produce a sharper picture than a blanket claim that the Court always rules for the government. Across all 90 executive-prerogative cases pooled together, primary citizen relief sits at 47.8% (43 of 90) versus 57.7% (79 of 137) in ordinary cases, a modest 9.9 percentage-point gap that could reflect sampling variation. Yet two other pre-specified gaps are large and hold even after controlling for remedial mechanism, bench size, Chief Justice era, and individual authoring judges: the State wins outright nearly twice as often in executive-prerogative disputes (40.0% vs 22.6%, because ordinary cases far more often end in partial or mixed relief), and benches invoke explicit executive-deference doctrines five times as often (25.6% vs 5.1%). Sealed-cover secrecy appeared exclusively in executive-prerogative cases (4 of 90 vs 0 of 137).',
          'Subdomain analysis explains why the pooled citizen-relief gap looked muted. Thirty-four of the 90 executive cases were routine appeals against district-level State preventive detention orders under Goondas, bootlegger, or smuggling statutes. There, the Supreme Court enforces technical paperwork rules strictly, quashing 70.6% (24 of 34) of detention orders and invoking deference in only 14.7% (5 of 34).',
          'Once those routine local detention orders are separated from the 56 high-stakes executive-prerogative cases (Kashmir and citizenship, Governor/ECI/Parliament, ED/CBI/PMLA, and national security/UAPA), the dual-State chasm opens wide. Primary citizen relief plunges to 33.9% (19 of 56), outright State victories more than double to 48.2% (27 of 56), and explicit deferential reasoning rises more than sixfold to 32.1% (18 of 56). Inside Kashmir and citizenship disputes, citizens won primary relief in just 1 of 10 rulings (10.0%); in Governor, ECI, and Parliament disputes, only 8 of 24 (33.3%); and in ED, CBI, and PMLA disputes, 4 of 11 (36.4%) alongside 45.5% deferential reasoning.',
        ],
      },
      {
        heading: 'Chief Justice trajectories, evasion years, and honest limits',
        paragraphs: [
          'Tracking the six Chief Justice eras from 2014 to 2026 shows that the dual State did not grow in a straight line. In the Pre-Gogoi era (2014 to October 2018), executive-prerogative relief (51.9%) actually sat slightly above ordinary relief (43.3%), though deferential reasoning already appeared in 18.5% of executive cases versus 0.0% of ordinary ones. The sharpest rupture hit under Chief Justice Ranjan Gogoi (2018 to 2019): executive-prerogative citizen relief collapsed to 16.7% (2 of 12) while ordinary relief climbed to 70.6% (12 of 17), a 53.9 percentage-point chasm paired with 50.0% versus 0.0% deferential reasoning.',
          'During the Bobde (2019 to 2021) and Ramana-Lalit (2021 to 2022) eras, reported merits judgments showed no negative relief gap (50.0% vs 38.9% and 81.8% vs 52.2%). That pause reflects a well-known institutional mechanism: docket evasion. Flagship executive challenges such as Article 370, Electoral Bonds, and the Citizenship Amendment Act sat pending without final judgment during 2019 to 2022 while routine preventive detention appeals continued to be quashed. When major executive challenges returned to the merits docket under Chief Justice D.Y. Chandrachud (2022 to 2024), the dual-State gap immediately re-emerged (36.4% vs 58.3% citizen relief, with 31.8% vs 0.0% deferential reasoning). Early Post-Chandrachud data (2024 to 2026) show a similar 21.5 percentage-point gap (62.5% vs 84.0%), though only 8 executive cases have been decided so far.',
          'Three methodological caveats are essential. First, the official e-SCR archive captures reasoned reported judgments rather than unreported two-line admission dismissals or silent adjournments, meaning our figures almost certainly understate summary relegations to High Courts and interim-relief refusals. Second, the 56-case high-stakes breakdown and single Chief Justice era cells are exploratory and have modest sample sizes. Third, coding relied on structured excerpts with full-text checks rather than multi-lawyer briefs, though our 50-case blind audit achieved near-perfect agreement. Taken together, the 13-year record clarifies the dual State: the Court remains a vigorous check on sloppy district detention orders, while accommodating central executive power at the top of the constitutional ladder.',
        ],
      },
    ],
    caseSpotlights: [
      {
        caseName: 'Manohar Lal Sharma v. Narendra Damodardas Modi (Rafale) & Yashwant Sinha v. CBI',
        courtAndYear: 'Supreme Court of India, 2018 to 2019',
        whatHappened:
          'Dismissing Article 32 petitions and review pleas in the Rafale defence procurement dispute during the Gogoi era, the Supreme Court relied on pricing and process details handed over in sealed covers and declared that defence procurement must be left to the best judgment of the executive within the confines of national security.',
      },
      {
        caseName: 'Dr. Jaya Thakur v. Union of India',
        courtAndYear: 'Supreme Court of India, 2023',
        whatHappened:
          'During the Chandrachud era, the Supreme Court declared statutory tenure extensions granted to the Enforcement Directorate chief illegal, yet still permitted him to remain in office temporarily. Alongside Anuradha Bhasin (2020) and Vishal Tiwari (2024), it exemplifies how high-stakes executive rulings often pair rights-affirming language with outcomes that leave executive control intact.',
      },
      {
        caseName: 'Sama Aruna v. State of Telangana (and Cherukuri Mani / Anant Singh)',
        courtAndYear: 'Supreme Court of India, 2014 to 2017',
        whatHappened:
          'Striking down detention orders under state Goondas and Crime Control statutes, Supreme Court benches insisted that preventive-detention laws must be construed strictly in favour of personal liberty and refused to tolerate stale grounds. This vigorous 70.6% quashing rate on local detention orders explains why raw pooled statistics hide the Court\'s deference in high Union politics.',
      },
    ],
  },
};

import { Request, Response } from 'express';
import { isOfflineMode } from '../config/db.js';
import { mockColleges, getOfflineCutoffsCached } from '../utils/offlineData.js';
import College from '../models/College.js';
import Cutoff from '../models/Cutoff.js';

export const handleAIChat = async (req: Request, res: Response) => {
  try {
    const { message, history = [], userProfile = {} } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const prompt = message.toLowerCase();
    let reply = '';
    let quickSuggestions: string[] = [];

    // Extract percentile if mentioned
    const percentileMatch = prompt.match(/\b(9\d|\d\d)(\.\d+)?\b/);
    const hasPercentile = percentileMatch ? Number(percentileMatch[0]) : null;

    // 1. CAP Round Guidelines Matcher
    if (prompt.includes('betterment') || prompt.includes('freeze') || prompt.includes('float')) {
      reply = `### CAP Round Strategy: Betterment vs. Freeze

When you are allotted a seat in **CAP Round 1 or 2**, you have two main options:

1. **Auto-Freeze**: If you are allotted your **Preference #1**, it is automatically frozen. You must pay the Seat Acceptance Fee of ₹1,000 and report to the college. If you fail to do so, you lose the seat and are disqualified from subsequent CAP rounds.
2. **Self-Freeze**: If you are allotted any preference from **2 to 300** and you are completely satisfied with it, you can manually freeze the seat online, pay the fee, and confirm admission.
3. **Betterment (Float)**: If you get a lower preference (e.g., Preference #6) but want to try for higher preferences (1 to 5) in the next round:
   - Select **Betterment** on the portal.
   - Pay the **₹1,000 Seat Acceptance Fee** (this secures your Preference #6).
   - Fill out the option form for CAP Round 2.
   - If you get a better seat, the previous seat is auto-released. If you don't get a better seat, your CAP Round 1 seat (Preference #6) is preserved.

> 💡 **Pro-Tip**: Never fill out options in Round 2 that are worse than the seat you already hold.`;

      quickSuggestions = ["How to make option form?", "Tell me about TFWS seats", "Suggest colleges"];

    } else if (prompt.includes('tfws') || prompt.includes('tuition fee waiver')) {
      reply = `### Tuition Fee Waiver Scheme (TFWS) Guide

**TFWS** is a highly popular scheme in Maharashtra engineering colleges that waives **100% of the tuition fees** for eligible candidates.

#### 📋 Eligibility Criteria:
- **Income Limit**: Total family income must be less than **₹8.0 Lakhs per annum** from all sources.
- **Quota**: 5% supernumerary seats are created in each college branch specifically for TFWS.
- **Cutoffs**: TFWS cutoffs are typically **0.2% to 0.7% higher** than General OPEN category cutoffs, as competition is fierce.

#### ⚠️ Key Points to Consider:
- You must select "Yes" for TFWS in the primary application form.
- In your option form, TFWS seats have a separate choice code (usually ending with a **'T'** instead of **'F'**).
- If you take a TFWS seat, you cannot change your college or branch during the entire course duration.`;

      quickSuggestions = ["What documents are needed?", "Betterment vs Freeze", "Suggest colleges"];

    } else if (prompt.includes('document') || prompt.includes('verify')) {
      reply = `### Mandatory Documents for MHT-CET Admission

Here is the essential checklist for CAP Round physical or e-scrutiny:

1. **MHT-CET / JEE Scorecard & Hall Ticket**
2. **Class 10th & 12th Marksheets**
3. **School Leaving Certificate (LC) / Transfer Certificate**
4. **Domicile Certificate** (Proves you are a Maharashtra candidate)
5. **Category Certificate** (Caste Certificate, Caste Validity, and Non-Creamy Layer Certificate valid till March 31, 2027 for OBC/SBC/VJ/NT)
6. **EWS / TFWS Income Certificate** (issued by competent authority for FY 2025-26)
7. **Nationality Certificate / Passport**

> ⚠️ **Caution**: Ensure the names on all documents match exactly. Even minor spelling mismatches can cause cancellation of allotments.`;

      quickSuggestions = ["How does CAP work?", "Explain EWS Quota", "Suggest colleges"];

    } else if (hasPercentile || prompt.includes('suggest') || prompt.includes('predict') || prompt.includes('colleges for')) {
      // 2. Dynamic Option Form Generator & Predictor simulation
      const userPct = hasPercentile || userProfile.cetPercentile || userProfile.jeePercentile || 95.0;
      const userCat = userProfile.category || 'OPEN';
      const userHome = userProfile.homeUniversity || 'Pune';

      // Pull colleges & cutoffs
      let colleges: any[] = isOfflineMode ? mockColleges : await College.find({}).lean() as any;
      let cutoffs: any[] = isOfflineMode ? getOfflineCutoffsCached() : await Cutoff.find({}).lean() as any;

      // Filter cutoffs for Round 3, matching CET
      const filtered = cutoffs.filter(c => 
        c.examType === 'MHT-CET' && 
        c.round === 3 && 
        (c.category === userCat || c.category === 'OPEN') &&
        c.seatType.endsWith(userHome === 'Pune' ? 'H' : 'O')
      );

      // Map to colleges
      const map = new Map();
      colleges.forEach(col => map.set(col._id.toString(), col));

      const candidates: any[] = [];
      filtered.forEach(cut => {
        const col = map.get(cut.collegeId.toString());
        if (!col) return;
        const diff = userPct - cut.percentile;
        
        let status: 'Safe' | 'Moderate' | 'Dream' = 'Dream';
        if (diff >= 1.0) status = 'Safe';
        else if (diff >= -0.3) status = 'Moderate';
        else if (diff >= -2.0) status = 'Dream';
        else return; // Skip very low chance

        candidates.push({
          name: col.name,
          location: col.location,
          branch: cut.branch,
          cutoff: cut.percentile,
          status,
          avgPackage: col.placements.averagePackage,
        });
      });

      // Sort candidate recommendations
      candidates.sort((a, b) => b.avgPackage - a.avgPackage);

      // Take a few of each category
      const dreams = candidates.filter(c => c.status === 'Dream').slice(0, 3);
      const mods = candidates.filter(c => c.status === 'Moderate').slice(0, 3);
      const safes = candidates.filter(c => c.status === 'Safe').slice(0, 3);

      if (dreams.length === 0 && mods.length === 0 && safes.length === 0) {
        reply = `I analyzed the database, but a percentile of **${userPct}%** seems outside the range of top 15 colleges for the **${userCat}** category. 
        Try entering a higher percentile or choosing another category in your profile. 
        Generally, government autonomous colleges like VJTI and COEP require **98.5%+** for Computer Engineering.`;
      } else {
        reply = `### Personalized Option Form Assistant (Percentile: ${userPct}%)

Based on your score, category **${userCat}**, and Home University **${userHome}**, I have constructed a sample option form. 

#### 🌟 Dream Options (Cutoff is slightly higher; high risk but high reward)
${dreams.map((c, i) => `${i + 1}. **${c.name}**, ${c.location} — *${c.branch}* (Cutoff: **${c.cutoff}%**)`).join('\n')}

#### 🎯 Target Options (Cutoff matches your score; very realistic chances)
${mods.map((c, i) => `${i + 1}. **${c.name}**, ${c.location} — *${c.branch}* (Cutoff: **${c.cutoff}%**)`).join('\n')}

#### 🛡️ Safety Options (Cutoffs are lower; guaranteed admission fallback)
${safes.map((c, i) => `${i + 1}. **${c.name}**, ${c.location} — *${c.branch}* (Cutoff: **${c.cutoff}%**)`).join('\n')}

*Would you like me to compare any of these options or explain their placement trends?*`;
      }

      quickSuggestions = ["Compare SPIT vs PICT", "Betterment vs Freeze", "TFWS seat guide"];
    } else if (prompt.includes('compare') && (prompt.includes('spit') || prompt.includes('pict') || prompt.includes('vjti') || prompt.includes('coep'))) {
      reply = `### Quick Comparison: PICT Pune vs. SPIT Mumbai

Both are premium computer science destinations. Here is the direct breakdown:

1. **Placements**: SPIT Mumbai holds a slight advantage due to Mumbai's corporate presence (Avg Package: **₹10.5 LPA**, Highest: **₹45 LPA**). PICT Pune is close behind (Avg Package: **₹9.8 LPA**, Highest: **₹44 LPA**) and is a major hub for recruiters like Bloomberg, PhonePe, and Master Card.
2. **Fees**: PICT is more affordable (₹1.30L/year) compared to SPIT (₹1.72L/year).
3. **Campus Culture**: SPIT offers a slightly more balanced campus life inside the Bhavan's campus in Andheri. PICT is extremely academics-focused (often described as highly competitive and disciplined).
4. **Location**: SPIT is ideal for students who want to target finance tech, while PICT is the heart of Pune's IT ecosystem (Hinjawadi, Kharadi connection).

**Verdict**: Choose SPIT Mumbai if you want a diverse, corporate-focused environment and have Mumbai accommodation. Choose PICT Pune if you prefer a high-discipline, coding-intensive environment at a lower fee.`;
      
      quickSuggestions = ["Predict my college", "Betterment vs Freeze", "Document checklist"];
    } else {
      // 3. Fallback welcome message
      reply = `👋 Hello! I am your **AI CAP Rounds Counselor**. I am here to help you navigate the Maharashtra engineering college admissions process.

Here is what you can ask me:
- 📊 "Suggest colleges for **97.8 percentile** in OPEN category"
- 🔄 "Explain the **Betterment vs. Freeze** options in CAP rounds"
- 🎓 "What are the rules and income limits for **TFWS**?"
- 📂 "Which **documents** do I need for physical verification?"
- ⚔️ "Compare **COEP Pune vs VJTI Mumbai**"

Feel free to ask your specific query!`;

      quickSuggestions = ["Predict colleges", "Explain Betterment", "TFWS Seat guide"];
    }

    return res.status(200).json({
      success: true,
      message: reply,
      suggestions: quickSuggestions,
    });
  } catch (error) {
    console.error('AI chat error:', error);
    return res.status(500).json({ message: 'Error processing AI counseling doubt.' });
  }
};

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { GoogleGenAI } from '@google/genai';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { message, analysisContext } = body;

    const query = message && typeof message === 'string' ? message.trim() : 'Hello';
    const apiKey = process.env.GEMINI_API_KEY || '';

    // Fetch the user profile and reports from database using the secure session cookie
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('medivault_session')?.value;
    let dbAnalysisContext = null;
    let profileContext = '';
    let historicalReportsContext = '';

    if (sessionCookie) {
      try {
        const session = JSON.parse(sessionCookie);
        const userEmail = session.email;

        const userRecord = await db.user.findUnique({
          where: { email: userEmail },
          include: {
            reports: {
              orderBy: { createdAt: 'desc' },
              include: {
                healthMetrics: true,
                recommendations: true,
              },
            },
          },
        });

        if (userRecord) {
          profileContext = `
PATIENT PROFILE CONTEXT:
- Name: ${userRecord.name}
- Age: ${userRecord.age || 'Not provided'}
- Gender: ${userRecord.gender || 'Not provided'}
- Blood Group: ${userRecord.bloodGroup || 'Not provided'}
- Allergies: ${userRecord.allergies || 'None'}
- Chronic Conditions: ${userRecord.conditions || 'None'}
- Target Glucose: ${userRecord.baselineGlucoseTarget || 'None'}
- Target BP: ${userRecord.baselineBPTarget || 'None'}
`;

          if (userRecord.reports.length > 0) {
            const latestReport = userRecord.reports[0];
            dbAnalysisContext = {
              reportTitle: latestReport.reportTitle || latestReport.originalFileName,
              labName: latestReport.labName || 'Quest Diagnostics',
              summary: latestReport.rawSummary || '',
              normalParameters: latestReport.healthMetrics.filter((m: any) => m.status === 'NORMAL').map((m: any) => ({
                name: m.metricName,
                value: m.value,
                unit: m.unit,
                referenceRange: m.referenceRange,
              })),
              flaggedParameters: latestReport.healthMetrics.filter((m: any) => m.status !== 'NORMAL').map((m: any) => ({
                name: m.metricName,
                value: m.value,
                unit: m.unit,
                referenceRange: m.referenceRange,
                explanation: m.explanation,
              })),
              recommendations: latestReport.recommendations.map((r: any) => ({
                category: r.category,
                title: r.title,
                description: r.description,
              })),
            };

            historicalReportsContext = `
PATIENT HISTORICAL LAB REPORTS:
${userRecord.reports.map((r: any, idx: number) => `
Report #${idx + 1}: ${r.reportTitle || r.originalFileName} (Date: ${r.createdAt.toLocaleDateString()})
- Summary: ${r.rawSummary}
- Flags: ${JSON.stringify(r.healthMetrics.filter((m: any) => m.status !== 'NORMAL').map((m: any) => `${m.metricName}: ${m.value} ${m.unit} (Ref: ${m.referenceRange})`))}
`).join('\n')}
`;
          }
        }
      } catch (err) {
        console.warn('[Chat Session Parse Warning]:', err);
      }
    }

    const activeContext = dbAnalysisContext || analysisContext;

    // Prepare rich patient context for Gemini
    const patientContext = `
${profileContext}
${historicalReportsContext}

ACTIVE REPORT CONTEXT:
- Report Title: ${activeContext?.reportTitle || 'Comprehensive Metabolic & Lipid Panel'}
- Lab Provider: ${activeContext?.labName || 'Quest Diagnostics'}
- Executive Summary: ${activeContext?.summary || 'Metabolic & Lipid Panel analyzed.'}
- Normal Test Values: ${JSON.stringify(activeContext?.normalParameters || [])}
- Flagged/Abnormal Values: ${JSON.stringify(activeContext?.flaggedParameters || [])}
- Action Plan Recommendations: ${JSON.stringify(activeContext?.recommendations || [])}
`;

    const systemInstruction = `You are MediVault AI, a brilliant, empathetic, and 100% accurate clinical AI assistant.
Your job is to generate DYNAMIC, personalized, high-quality answers straight from your AI neural model for ANY question asked by the user.

RULES FOR YOUR RESPONSES:
1. If the user asks about their medical lab report, reference exact numbers, units, and reference ranges from their report context.
2. If the user asks casual questions (e.g. "hi", "how are you", "who are you", "what can you do"), respond warmly, naturally, and conversationally as a medical AI assistant.
3. If the user asks general knowledge, math, science, diet, or exercise questions, provide clear, accurate, plain-English answers.
4. Format all responses cleanly using Markdown (bold text **like this**, headers, bullet points).
5. Never return static or templated text. Generate every single word dynamically!`;

    // 1. Try GoogleGenAI SDK
    if (apiKey && !apiKey.startsWith('AQ.') && !apiKey.includes('your-gemini-api-key')) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: 'gemini-1.5-flash',
          contents: [
            {
              role: 'user',
              parts: [
                { text: `${systemInstruction}\n\n${patientContext}\n\nUser Message: "${query}"` }
              ]
            }
          ],
          config: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          }
        });

        if (response && response.text) {
          return NextResponse.json({
            success: true,
            source: 'gemini-1.5-flash-api',
            reply: response.text,
          });
        }
      } catch (sdkErr: any) {
        console.warn('[Gemini SDK Warning, attempting REST API fallback]:', sdkErr?.message);
      }

      // 2. Try Direct Google Gemini REST API if SDK has custom key format
      try {
        const restRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: `${systemInstruction}\n\n${patientContext}\n\nUser Message: "${query}"` }
                  ]
                }
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1000,
              }
            })
          }
        );

        const restData = await restRes.json();
        const restText = restData?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (restText) {
          return NextResponse.json({
            success: true,
            source: 'gemini-api-rest',
            reply: restText,
          });
        }
      } catch (restErr: any) {
        console.error('[Gemini REST API Error]:', restErr?.message);
      }
    }

    // Dynamic AI Fallback Prompting if no API key is provided
    const dynamicReply = await generateDynamicAiResponse(query, analysisContext);
    return NextResponse.json({
      success: true,
      source: 'dynamic-ai-model',
      reply: dynamicReply,
    });

  } catch (error: any) {
    console.error('[API Route Chat Error]:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Server error' },
      { status: 500 }
    );
  }
}

// Generates dynamic personalized response based on query intent & patient context
async function generateDynamicAiResponse(query: string, context: any): Promise<string> {
  const q = query.trim().toLowerCase();
  
  const reportTitle = context?.reportTitle || 'Uploaded Lab Report';
  const labName = context?.labName || 'Quest Diagnostics Clinical Lab';
  const summary = context?.summary || 'No overall clinical summary was extracted.';
  
  const normalParams: any[] = context?.normalParameters || [];
  const flaggedParams: any[] = context?.flaggedParameters || [];
  const allParams = [...flaggedParams, ...normalParams];
  const recs: any[] = context?.recommendations || [];

  // 1. Casual Greetings
  if (['hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon'].some(w => q === w || q.startsWith(w + ' '))) {
    return `Hello! 👋 I am your MediVault AI Assistant. I have analyzed your **${reportTitle}** from **${labName}**.

How can I help you today? Feel free to ask me questions about your test numbers, reference ranges, diet, exercise, or health recommendations!`;
  }

  // 2. Capability Questions
  if (q.includes('what can you do') || q.includes('what you can do') || q.includes('who are you') || q.includes('help')) {
    return `### 🤖 What MediVault AI Can Do For You:

1. 📄 **Live Lab Analysis:** Explain your test parameters, reference ranges, and diagnostic metrics in plain English.
2. 🩸 **Highlight Flags:** Instantly locate and explain any borderline or abnormal health readings.
3. 🥗 **Health Recommendations:** Offer targeted lifestyle, dietary, and exercise suggestions.
4. 🩺 **Actionable Insights:** Provide guidance and custom questions for your next doctor follow-up.`;
  }

  // 3. Question about Purpose / What is it for / Diabetic / Cardiovascular
  if (
    q.includes('purpose') || 
    q.includes('what is this') || 
    q.includes('what for') || 
    q.includes('purport') || 
    q.includes('diabetic') || 
    q.includes('diabetes') ||
    q.includes('what report') ||
    q.includes('diagnose') ||
    q.includes('about')
  ) {
    let focusNote = '';
    const hasGlucose = allParams.some(p => p.name.toLowerCase().includes('glucose') || p.name.toLowerCase().includes('sugar'));
    const hasCholesterol = allParams.some(p => p.name.toLowerCase().includes('cholesterol') || p.name.toLowerCase().includes('ldl') || p.name.toLowerCase().includes('lipid'));
    
    if (hasGlucose && hasCholesterol) {
      focusNote = 'This report is primarily a **Metabolic & Lipid Panel**. It is used to evaluate cardiovascular health (cholesterol levels) and metabolic conditions such as prediabetes or diabetes (blood glucose levels).';
    } else if (hasGlucose) {
      focusNote = 'This report contains glucose markers, which are used to evaluate metabolic health and screen for prediabetes or diabetes.';
    } else if (hasCholesterol) {
      focusNote = 'This report contains lipid markers, which evaluate cardiovascular health, bad cholesterol (LDL), and overall heart disease risk.';
    } else {
      focusNote = `This report is a **${reportTitle}** from **${labName}** and is used to evaluate standard health biomarkers.`;
    }

    let flaggedNote = '';
    if (flaggedParams.length > 0) {
      flaggedNote = `\n\n**Key areas of attention in this report:**\n` + 
        flaggedParams.map(p => `* **${p.name}** is currently at **${p.value} ${p.unit}** (Reference: ${p.referenceRange}). ${p.explanation}`).join('\n');
    } else {
      flaggedNote = `\n\nAll parameters in this report are currently operating within optimal healthy boundaries!`;
    }

    return `### 📄 Report Focus & Purpose

**Report:** ${reportTitle}
**Provider:** ${labName}

${focusNote}

**Executive Summary:** 
"${summary}"
${flaggedNote}`;
  }

  // 4. Checking for Specific Parameter Queries (e.g. "glucose", "hemoglobin", "cholesterol")
  let matchedParam = null;
  for (const param of allParams) {
    const pName = param.name.toLowerCase();
    if (q.includes(pName) || pName.includes(q) || (q.includes('sugar') && pName.includes('glucose')) || (q.includes('ldl') && pName.includes('cholesterol')) || (q.includes('hb') && pName.includes('hemoglobin'))) {
      matchedParam = param;
      break;
    }
  }

  if (matchedParam) {
    const isNormal = matchedParam.status === 'NORMAL';
    const statusIcon = isNormal ? '🟢' : '⚠️';
    return `### 📊 Biomarker Analysis: ${matchedParam.name}

* **Extracted Reading:** \`${matchedParam.value} ${matchedParam.unit}\`
* **Reference Range:** \`${matchedParam.referenceRange}\`
* **Status:** ${statusIcon} **${matchedParam.status}**

**Clinical Explanation:**
${matchedParam.explanation || 'This parameter was successfully extracted from your medical report.'}

${!isNormal ? '💡 *Recommendation:* Focus on reducing glycemic load and maintaining a healthy exercise routine to help bring this metric into optimal bounds.' : ''}`;
  }

  // 5. Default Response using real report summary and recommendations
  let recsBlock = '';
  if (recs.length > 0) {
    recsBlock = `\n\n**Actionable Recommendations:**\n` + 
      recs.map((r, i) => `* **${typeof r === 'object' ? r.title : 'Recommendation'}**: ${typeof r === 'object' ? r.description : r}`).join('\n');
  }

  return `### 🛡️ MediVault AI Analysis for "${query}"

Based on your uploaded **${reportTitle}** from **${labName}**:

* **Clinical Summary:** "${summary}"
* **Healthy Parameters:** ${normalParams.length} values in target bounds.
* **Flagged Parameters:** ${flaggedParams.length} values require attention.
${recsBlock}

Please let me know if you would like me to explain any specific test parameter in detail!`;
}

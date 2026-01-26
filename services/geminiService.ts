import { GoogleGenAI } from "@google/genai";
import { ReturnOrder, AnomalyType } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeReturnRisk = async (orders: ReturnOrder[]): Promise<string> => {
  if (!apiKey) return "未配置 API Key，无法生成智能分析。";

  const abnormalOrders = orders.filter(o => o.anomalyType !== AnomalyType.NONE);
  const summary = abnormalOrders.map(o => 
    `- 订单 ${o.orderId} (${o.platform}): ${o.anomalyType}。 原因: ${o.returnReason}`
  ).join('\n');

  const prompt = `
    你是一个服务于中国农村中小电商商家的物流专家助手。
    请分析以下异常退货订单，并提供一份简明扼要的、可执行的建议摘要（不超过100字），帮助商家减少损失。
    重点关注实际操作步骤，例如“联系快递核实”、“确认重量”等。请用中文回答。
    
    异常订单列表:
    ${summary || "当前无异常订单。"}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "暂无分析建议。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "分析服务暂时不可用，请稍后再试。";
  }
};

export const suggestMatching = async (trackingNumber: string): Promise<string> => {
    if (!apiKey) return "API Key 缺失。";
    
    const prompt = `
      商家收到一个退货快递单号 ${trackingNumber}，但在系统中找不到对应的原始订单。
      请推测3个可能的原因，解释为什么多平台（如淘宝、拼多多）电商系统中会出现单号不匹配的情况。
      请用中文简要回答。
    `;

    try {
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
        });
        return response.text || "暂无建议。";
    } catch (error) {
        return "服务不可用。";
    }
}
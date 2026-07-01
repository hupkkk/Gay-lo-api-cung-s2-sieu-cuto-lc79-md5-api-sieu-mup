const express = require('express');
const axios = require('axios');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

// ============================================================
// THUẬT TOÁN HOÀNG VIP WIN
// ============================================================
class KhongGianHoangVip {
    constructor() {
        this.soChieu = 13;
        this.hangSoVip = Math.pow(Math.PI, Math.E) * Math.pow(1.618033988749895, 13);
        this.maTranCoSo = this._taoMaTranGoc();
    }

    _taoMaTranGoc() {
        const maTran = [];
        for (let i = 0; i < this.soChieu; i++) {
            const hang = [];
            for (let j = 0; j < this.soChieu; j++) {
                const giaTri = (Math.sin(i * j * this.hangSoVip) * 1e18) % 256;
                hang.push(Math.floor(giaTri));
            }
            maTran.push(hang);
        }
        return maTran;
    }

    tichVoHuong(vectorA, vectorB) {
        return vectorA.reduce((acc, a, idx) => acc ^ (a * vectorB[idx]), 0);
    }
}

class DuDoanHoangVip {
    constructor() {
        this.khongGian = new KhongGianHoangVip();
        this.moHinh = new Map();
        this.soLanDuDoan = 0;
        this.lichSuHash = [];
        const mau = [];
        for (let i = 0; i < 20; i++) {
            mau.push(crypto.createHash('md5').update('hoangvip_seed_' + i + '_' + Date.now()).digest('hex'));
        }
        this.capNhatMoHinh(mau);
    }

    trichXuatDacTrung(chuoiHash) {
        const dacTrung = [];
        for (let i = 0; i < 13; i++) {
            const doan = chuoiHash.substring(i * 2, i * 2 + 2);
            dacTrung.push(doan ? parseInt(doan, 16) : 0);
        }
        const dacTrungBienDoi = [];
        for (let i = 0; i < this.khongGian.soChieu; i++) {
            const tich = this.khongGian.tichVoHuong(
                dacTrung,
                this.khongGian.maTranCoSo[i]
            );
            dacTrungBienDoi.push(tich % 256);
        }
        return dacTrungBienDoi;
    }

    duDoanHashTiepTheo(hashHienTai, soLuong = 5) {
        this.soLanDuDoan++;
        const dacTrung = this.trichXuatDacTrung(hashHienTai);
        const key = dacTrung.join(',');
        const duDoan = [];

        if (this.moHinh.has(key)) {
            const cacKhaNang = this.moHinh.get(key);
            const tanSuat = new Map();
            for (const k of cacKhaNang) {
                const kStr = k.join(',');
                tanSuat.set(kStr, (tanSuat.get(kStr) || 0) + 1);
            }
            const sorted = Array.from(tanSuat.entries()).sort((a, b) => b[1] - a[1]);
            for (const [kStr] of sorted.slice(0, soLuong)) {
                const dacTrungTuple = kStr.split(',').map(Number);
                const hashDuDoan = dacTrungTuple.map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
                duDoan.push(hashDuDoan);
            }
        }

        while (duDoan.length < soLuong) {
            const hashMoi = this._ngoaiSuy(dacTrung);
            duDoan.push(hashMoi);
        }
        return duDoan;
    }

    _ngoaiSuy(dacTrung) {
        const hashMoi = [];
        for (let i = 0; i < dacTrung.length; i++) {
            const giaTri = (dacTrung[i] * Math.pow(this.khongGian.hangSoVip, i + 1) +
                            Math.sin(this.soLanDuDoan * Math.PI / 13) * 255) % 256;
            hashMoi.push(Math.floor(giaTri).toString(16).padStart(2, '0'));
        }
        return hashMoi.join('').slice(0, 32);
    }

    capNhatMoHinh(hashList) {
        for (let i = 0; i < hashList.length - 1; i++) {
            const dacTrungHienTai = this.trichXuatDacTrung(hashList[i]);
            const dacTrungTiep = this.trichXuatDacTrung(hashList[i + 1]);
            const key = dacTrungHienTai.join(',');
            if (!this.moHinh.has(key)) this.moHinh.set(key, []);
            this.moHinh.get(key).push(dacTrungTiep);
        }
        this.lichSuHash.push(...hashList);
        if (this.lichSuHash.length > 10000) this.lichSuHash = this.lichSuHash.slice(-5000);
    }
}

// ============================================================
// THUẬT TOÁN ADVANCED ENGINE (CỦA BẠN)
// ============================================================
class AdvancedPredictionEngine {
    constructor() {
        this.CAU_DATA_100 = this._initCauData();
        this.STATS = {
            lastPrediction: -1,
            history: []
        };
        this.weights = {
            beCau: 10.0,
            cau: 5.0,
            nn: 3.0,
            markov: 2.5,
            svm: 2.0
        };
    }

    _initCauData() {
        const data = [];
        const breakPatterns = [
            { breakSeq: 'TTTT', breakPred: 0, seq: 'TTT', pred: 1 },
            { breakSeq: 'XXXX', breakPred: 1, seq: 'XXX', pred: 0 },
            { breakSeq: 'TTXTT', breakPred: 0, seq: 'TTX', pred: 1 },
            { breakSeq: 'XXTXX', breakPred: 1, seq: 'XXT', pred: 0 },
            { breakSeq: 'TXTXT', breakPred: 0, seq: 'TXT', pred: 0 },
            { breakSeq: 'XTXTX', breakPred: 1, seq: 'XTX', pred: 1 },
            { breakSeq: 'TTXXTT', breakPred: 0, seq: 'TTXX', pred: 1 },
            { breakSeq: 'XXTTXX', breakPred: 1, seq: 'XXTT', pred: 0 },
            { breakSeq: 'TXTXXT', breakPred: 0, seq: 'TXTX', pred: 0 },
            { breakSeq: 'XTXTXX', breakPred: 1, seq: 'XTXT', pred: 1 },
            { breakSeq: 'TTTXT', breakPred: 0, seq: 'TTTX', pred: 1 },
            { breakSeq: 'XXXTX', breakPred: 1, seq: 'XXXT', pred: 0 },
            { breakSeq: 'TXXTX', breakPred: 1, seq: 'TXXT', pred: 0 },
            { breakSeq: 'XTTXT', breakPred: 0, seq: 'XTTX', pred: 1 },
        ];
        const normalPatterns = [
            { seq: 'TT', pred: 1 }, { seq: 'XX', pred: 0 },
            { seq: 'TXT', pred: 0 }, { seq: 'XTX', pred: 1 },
            { seq: 'TTX', pred: 0 }, { seq: 'XXT', pred: 1 },
            { seq: 'TXX', pred: 1 }, { seq: 'XTT', pred: 0 },
            { seq: 'TTTX', pred: 0 }, { seq: 'XXXT', pred: 1 },
            { seq: 'TXTX', pred: 0 }, { seq: 'XTXT', pred: 1 },
            { seq: 'TTXT', pred: 1 }, { seq: 'XXTX', pred: 0 },
            { seq: 'TXXT', pred: 0 }, { seq: 'XTTX', pred: 1 },
        ];
        for (const bp of breakPatterns) {
            data.push({ breakSeq: bp.breakSeq, breakPred: bp.breakPred, seq: bp.seq, pred: bp.pred, weight: 2.0 });
        }
        for (const np of normalPatterns) {
            data.push({ breakSeq: null, breakPred: -1, seq: np.seq, pred: np.pred, weight: 1.0 });
        }
        return data;
    }

    _feedForward(history) {
        try {
            if (!history || history.length < 10) return 0.5;
            const recent = history.slice(-10).map(h => h === 'T' ? 1 : 0);
            let sum = 0;
            for (let i = 0; i < recent.length; i++) {
                sum += recent[i] * (1 + i / recent.length);
            }
            const avg = sum / recent.length;
            const sigmoid = 1 / (1 + Math.exp(-(avg - 0.5) * 4));
            const trend = this._trendStrength(history);
            const adjusted = sigmoid * (0.7 + 0.3 * trend);
            return Math.min(0.95, Math.max(0.05, adjusted));
        } catch (e) {
            return 0.5;
        }
    }

    _trendStrength(history) {
        if (history.length < 5) return 0.5;
        const recent = history.slice(-5);
        const tCount = recent.filter(h => h === 'T').length;
        return Math.abs(tCount / recent.length - 0.5) * 2;
    }

    _markovOrder4(history) {
        try {
            if (!history || history.length < 5) return -1;
            const last4 = history.slice(-4);
            const pattern = last4.join('');
            let tCount = 0, xCount = 0;
            const search = history.slice(0, -4);
            for (let i = 0; i <= search.length - 4; i++) {
                const subPattern = search.slice(i, i + 4).join('');
                if (subPattern === pattern) {
                    const next = search[i + 4];
                    if (next === 'T') tCount++;
                    else if (next === 'X') xCount++;
                }
            }
            const total = tCount + xCount;
            if (total === 0) return -1;
            const confidence = Math.max(tCount, xCount) / total;
            if (confidence < 0.6) return -1;
            return tCount > xCount ? 1 : 0;
        } catch (e) {
            return -1;
        }
    }

    _svmKernel(history) {
        try {
            if (!history || history.length < 10) return -1;
            const recent = history.slice(-15);
            let tCount = recent.filter(h => h === 'T').length;
            let xCount = recent.filter(h => h === 'X').length;
            let changes = 0;
            for (let i = 1; i < recent.length; i++) {
                if (recent[i] !== recent[i-1]) changes++;
            }
            const volatility = changes / (recent.length - 1);
            let score = 0;
            if (tCount > xCount * 1.3) score += 0.4;
            if (xCount > tCount * 1.3) score -= 0.4;
            if (volatility < 0.3) {
                const last = recent[recent.length - 1];
                if (last === 'T') score += 0.3;
                else score -= 0.3;
            } else if (volatility > 0.6) {
                const last = recent[recent.length - 1];
                if (last === 'T') score -= 0.2;
                else score += 0.2;
            }
            if (Math.abs(score) < 0.3) return -1;
            return score > 0 ? 1 : 0;
        } catch (e) {
            return -1;
        }
    }

    _cryptoHash(data) {
        try {
            const str = data.join('');
            let hash = 0;
            for (let i = 0; i < str.length; i++) {
                const char = str.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash;
            }
            return Math.abs(hash) % 2;
        } catch (e) {
            return Math.floor(Math.random() * 2);
        }
    }

    predict(history) {
        if (!history || history.length < 10) {
            return { prediction: -1, confidence: 0, reasons: ['Chưa đủ dữ liệu'] };
        }

        try {
            const pStr = history.slice(0, 20).join('');
            let beCauPred = -1;
            let cauPred = -1;
            let beCauConfidence = 0;
            let cauConfidence = 0;

            for (let i = 0; i < this.CAU_DATA_100.length; i++) {
                const p = this.CAU_DATA_100[i];
                if (p.breakSeq && pStr.startsWith(p.breakSeq)) {
                    beCauPred = p.breakPred;
                    beCauConfidence = 0.85;
                    break;
                }
                if (cauPred === -1 && p.seq && pStr.startsWith(p.seq)) {
                    cauPred = p.pred;
                    cauConfidence = 0.7;
                }
            }

            const nnOut = this._feedForward(history);
            const nnPred = nnOut > 0.55 ? 1 : (nnOut < 0.45 ? 0 : -1);
            const nnConfidence = Math.abs(nnOut - 0.5) * 2;

            const markov4Pred = this._markovOrder4(history);
            const markovConfidence = markov4Pred !== -1 ? 0.65 : 0;

            const svmPred = this._svmKernel(history);
            const svmConfidence = svmPred !== -1 ? 0.6 : 0;

            let scoreTai = 0;
            let scoreXiu = 0;
            let totalWeight = 0;
            const votes = [];

            const addVote = (pred, weight, name, confidence) => {
                if (pred === -1) return;
                if (pred === 1) {
                    scoreTai += weight * confidence;
                } else if (pred === 0) {
                    scoreXiu += weight * confidence;
                }
                totalWeight += weight * confidence;
                votes.push({ name, pred, weight, confidence });
            };

            if (beCauPred !== -1) {
                addVote(beCauPred, this.weights.beCau, 'Bẻ Cầu', beCauConfidence);
            } else if (cauPred !== -1) {
                addVote(cauPred, this.weights.cau, 'Cầu', cauConfidence);
            }

            addVote(nnPred, this.weights.nn, 'Neural Network', nnConfidence);
            addVote(markov4Pred, this.weights.markov, 'Markov-4', markovConfidence);
            addVote(svmPred, this.weights.svm, 'SVM Kernel', svmConfidence);

            let finalPred = -1;
            let confidence = 0;
            let reasons = [];

            if (scoreTai > scoreXiu && totalWeight > 0) {
                finalPred = 1;
                confidence = scoreTai / totalWeight;
                reasons = votes.filter(v => v.pred === 1).map(v => v.name);
            } else if (scoreXiu > scoreTai && totalWeight > 0) {
                finalPred = 0;
                confidence = scoreXiu / totalWeight;
                reasons = votes.filter(v => v.pred === 0).map(v => v.name);
            } else {
                const dynHash = this._cryptoHash(history.slice(0, 10));
                finalPred = dynHash % 2;
                confidence = 0.5;
                reasons = ['Random (hòa)'];
            }

            this.STATS.lastPrediction = finalPred;
            this.STATS.history.push(finalPred);
            if (this.STATS.history.length > 100) {
                this.STATS.history.shift();
            }

            return {
                prediction: finalPred,
                confidence: Math.min(0.95, confidence),
                reasons: reasons,
                details: {
                    beCau: beCauPred !== -1 ? { pred: beCauPred, conf: beCauConfidence } : null,
                    cau: cauPred !== -1 ? { pred: cauPred, conf: cauConfidence } : null,
                    nn: nnPred !== -1 ? { pred: nnPred, conf: nnConfidence } : null,
                    markov: markov4Pred !== -1 ? { pred: markov4Pred, conf: markovConfidence } : null,
                    svm: svmPred !== -1 ? { pred: svmPred, conf: svmConfidence } : null,
                    scoreTai: scoreTai,
                    scoreXiu: scoreXiu,
                    totalWeight: totalWeight
                }
            };

        } catch (e) {
            console.error('Advanced prediction error:', e);
            return {
                prediction: -1,
                confidence: 0,
                reasons: ['Lỗi: ' + e.message],
                details: null
            };
        }
    }
}

// ============================================================
// HỆ THỐNG DỰ ĐOÁN CHỈ DÙNG 2 THUẬT TOÁN
// ============================================================
class PredictionSystem {
    constructor() {
        this.history = [];
        this.hoangVip = new DuDoanHoangVip();
        this.advancedEngine = new AdvancedPredictionEngine();
        this._cachedPredictions = null;
        this._cacheTime = 0;
        this._initSampleData();
    }

    _initSampleData() {
        const sampleResults = [];
        let last = 'T';
        for (let i = 0; i < 20; i++) {
            let r;
            if (i < 5) r = 'T';
            else if (i < 10) r = 'X';
            else {
                const rand = Math.random();
                if (rand < 0.45) r = 'T';
                else if (rand < 0.9) r = 'X';
                else r = last;
            }
            sampleResults.push(r);
            last = r;
        }
        sampleResults.forEach(r => this.addResult(r));
    }

    addResult(result) {
        this.history.push(result);
        if (this.history.length > 200) this.history.shift();
        
        const hashStr = crypto.createHash('md5').update(Date.now().toString() + result + this.history.length).digest('hex');
        this.hoangVip.capNhatMoHinh([hashStr]);
        
        this._cachedPredictions = null;
    }

    getFinalPrediction() {
        const now = Date.now();
        if (this._cachedPredictions && (now - this._cacheTime) < 5000) {
            return this._cachedPredictions;
        }

        let tScore = 0, xScore = 0;
        let reasons = [];
        let allVotes = [];

        // 1. Hoàng VIP
        if (this.history.length > 2) {
            const hashStr = crypto.createHash('md5').update(Date.now().toString() + this.history.length).digest('hex');
            const hvPreds = this.hoangVip.duDoanHashTiepTheo(hashStr, 3);
            if (hvPreds.length > 0) {
                let hvT = 0, hvX = 0;
                hvPreds.forEach(h => {
                    const sum = h.split('').reduce((a,b) => a + parseInt(b,16), 0);
                    const probT = 0.5 + (sum - 128) / 256 * 0.3;
                    if (probT > 0.5) {
                        hvT += probT;
                        allVotes.push({ source: 'HoàngVIP', pred: 1, weight: probT });
                    } else {
                        hvX += (1 - probT);
                        allVotes.push({ source: 'HoàngVIP', pred: 0, weight: (1 - probT) });
                    }
                });
                if (hvT > hvX) {
                    tScore += hvT;
                    reasons.push(`HoàngVIP: Tài (${(hvT * 100).toFixed(1)}%)`);
                } else {
                    xScore += hvX;
                    reasons.push(`HoàngVIP: Xỉu (${(hvX * 100).toFixed(1)}%)`);
                }
            }
        }

        // 2. Advanced Engine
        const advPred = this.advancedEngine.predict(this.history);
        if (advPred.prediction !== -1) {
            const weight = advPred.confidence * 2.0;
            if (advPred.prediction === 1) {
                tScore += weight;
                allVotes.push({ source: 'Advanced', pred: 1, weight: weight });
                reasons.push(`Advanced: Tài (${(advPred.confidence * 100).toFixed(1)}%)`);
            } else if (advPred.prediction === 0) {
                xScore += weight;
                allVotes.push({ source: 'Advanced', pred: 0, weight: weight });
                reasons.push(`Advanced: Xỉu (${(advPred.confidence * 100).toFixed(1)}%)`);
            }
            
            if (advPred.details) {
                const details = advPred.details;
                if (details.beCau) reasons.push(`Bẻ cầu: ${details.beCau.pred === 1 ? 'Tài' : 'Xỉu'}`);
                if (details.cau) reasons.push(`Cầu: ${details.cau.pred === 1 ? 'Tài' : 'Xỉu'}`);
                if (details.nn && details.nn.pred !== -1) reasons.push(`NN: ${details.nn.pred === 1 ? 'Tài' : 'Xỉu'}`);
                if (details.markov && details.markov.pred !== -1) reasons.push(`Markov-4: ${details.markov.pred === 1 ? 'Tài' : 'Xỉu'}`);
                if (details.svm && details.svm.pred !== -1) reasons.push(`SVM: ${details.svm.pred === 1 ? 'Tài' : 'Xỉu'}`);
            }
        }

        const totalScore = tScore + xScore;
        let result = null;
        
        if (totalScore === 0) {
            // Fallback: dùng lịch sử
            if (this.history.length > 0) {
                const last = this.history[this.history.length - 1];
                result = {
                    prediction: last,
                    confidence: 0.5,
                    reasons: ['Fallback: Lịch sử']
                };
            } else {
                result = {
                    prediction: 'T',
                    confidence: 0.5,
                    reasons: ['Fallback: Mặc định']
                };
            }
        } else {
            const finalPrediction = tScore > xScore ? 'T' : 'X';
            let finalConfidence = Math.max(tScore, xScore) / totalScore;
            const uniqueVotes = new Set(allVotes.map(v => v.source));
            const voteBonus = Math.min(0.1, uniqueVotes.size * 0.05);
            finalConfidence = Math.min(0.95, finalConfidence + voteBonus);
            
            result = {
                prediction: finalPrediction,
                confidence: finalConfidence,
                reasons: reasons.slice(0, 5)
            };
        }

        this._cachedPredictions = result;
        this._cacheTime = now;
        
        return result;
    }

    addResultAndUpdate(phienId, result, dices) {
        this.addResult(result);
        return this.getFinalPrediction();
    }
}

// ============================================================
// SERVER
// ============================================================
const predictor = new PredictionSystem();

let currentPrediction = null;

function generateDefaultPrediction() {
    try {
        const predEntry = predictor.getFinalPrediction();
        currentPrediction = {
            id: "s2king",
            phien: "demo",
            ket_qua: "tài",
            xuc_xac: "4-5-6",
            phien_moi: "demo",
            du_doan: predEntry ? (predEntry.prediction === 'T' ? 'tài' : 'xỉu') : 'chờ',
            do_tin_cay: predEntry ? Math.round((predEntry.confidence || 0.5) * 100) + '%' : 'N/A',
            ly_do: predEntry && predEntry.reasons ? predEntry.reasons.join('; ') : 'Đang khởi tạo...',
            ty_le_tai: predEntry ? (predEntry.confidence || 0.5).toFixed(3) : '0'
        };
    } catch (e) {
        currentPrediction = {
            id: "s2king",
            phien: "demo",
            ket_qua: "tài",
            xuc_xac: "4-5-6",
            phien_moi: "demo",
            du_doan: "chờ",
            do_tin_cay: "N/A",
            ly_do: "Lỗi khởi tạo",
            ty_le_tai: "0"
        };
    }
}

generateDefaultPrediction();

const API_URL = "https://wtxmd52.tele68.com/v1/txmd5/lite-sessions?cp=R&cl=R&pf=web&at=15766f58a95cb4f95975ffcf643f524c";
let lastId = null;

async function updateDataAndPredict() {
    try {
        const resp = await axios.get(API_URL, { timeout: 10000 });
        const list = resp.data?.list || [];
        if (!list.length) return;

        const latest = list[0];
        const phienId = latest.id;
        const resultStr = latest.resultTruyenThong;
        const dices = latest.dices || [];

        if (lastId !== phienId) {
            let result = resultStr ? (resultStr.toUpperCase() === "TAI" ? "T" : "X") 
                        : (dices.length === 3 ? (dices.reduce((a,b)=>a+b,0) >= 11 ? "T" : "X") : "T");

            const predEntry = predictor.addResultAndUpdate(phienId, result, dices);

            currentPrediction = {
                id: "s2king",
                phien: phienId,
                ket_qua: resultStr ? resultStr.toLowerCase() : (result === 'T' ? 'tài' : 'xỉu'),
                xuc_xac: dices.length === 3 ? dices.join('-') : "?-?-?",
                phien_moi: String(Number(phienId) + 1),
                du_doan: predEntry ? (predEntry.prediction === 'T' ? 'tài' : 'xỉu') : 'chờ',
                do_tin_cay: predEntry ? Math.round((predEntry.confidence || 0.5) * 100) + '%' : 'N/A',
                ly_do: predEntry && predEntry.reasons ? predEntry.reasons.join('; ') : 'Chưa đủ dữ liệu',
                ty_le_tai: predEntry ? (predEntry.confidence || 0.5).toFixed(3) : '0'
            };

            lastId = phienId;
            console.log(`[${new Date().toLocaleTimeString()}] ✅ Cập nhật phiên ${phienId} → ${result}`);
        }
    } catch (e) {
        console.log(`[${new Date().toLocaleTimeString()}] ⚠️ API lỗi: ${e.message}`);
    }
}

setTimeout(() => {
    updateDataAndPredict();
}, 1000);

setInterval(updateDataAndPredict, 10000);

// ============================================================
// ROUTES
// ============================================================
app.get('/predict', (req, res) => {
    const advPred = predictor.advancedEngine.predict(predictor.history);
    const response = {
        ...currentPrediction,
        advanced: {
            prediction: advPred.prediction === 1 ? 'tài' : (advPred.prediction === 0 ? 'xỉu' : 'chờ'),
            confidence: advPred.confidence || 0,
            reasons: advPred.reasons || [],
            details: advPred.details || null
        }
    };
    res.json(response);
});

app.get('/predict/text', (req, res) => {
    const d = currentPrediction;
    const advPred = predictor.advancedEngine.predict(predictor.history);
    const text = `═══════════════════════════════════════
  🎲 DỰ ĐOÁN TÀI XỈU - 2 THUẬT TOÁN 🎲
═══════════════════════════════════════
📌 PHIÊN: ${d.phien}
📊 KẾT QUẢ: ${d.ket_qua.toUpperCase()}
🎲 XÚC XẮC: ${d.xuc_xac}
🔮 DỰ ĐOÁN: ${d.du_doan.toUpperCase()}
🎯 ĐỘ TIN CẬY: ${d.do_tin_cay}
📝 LÝ DO: ${d.ly_do}
───────────────────────────────────────
🤖 ADVANCED ENGINE:
   Dự đoán: ${advPred.prediction === 1 ? 'TÀI' : (advPred.prediction === 0 ? 'XỈU' : 'CHỜ')}
   Tin cậy: ${((advPred.confidence || 0) * 100).toFixed(1)}%
   Lý do: ${(advPred.reasons || []).join(', ') || 'Không có'}
───────────────────────────────────────
🎯 HOÀNG VIP: Đã tích hợp
═══════════════════════════════════════
   PHIÊN MỚI: ${d.phien_moi}
   TỶ LỆ TÀI: ${((parseFloat(d.ty_le_tai) || 0) * 100).toFixed(1)}%
═══════════════════════════════════════`;
    res.send(text);
});

app.get('/predict/advanced', (req, res) => {
    const advPred = predictor.advancedEngine.predict(predictor.history);
    res.json({
        ...currentPrediction,
        advanced: {
            prediction: advPred.prediction === 1 ? 'tài' : (advPred.prediction === 0 ? 'xỉu' : 'chờ'),
            confidence: advPred.confidence || 0,
            reasons: advPred.reasons || [],
            details: advPred.details || null
        }
    });
});

app.get('/', (req, res) => {
    const d = currentPrediction;
    const advPred = predictor.advancedEngine.predict(predictor.history);
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>🎲 Dự Đoán Tài Xỉu</title>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body { 
                background: linear-gradient(135deg, #0a0a1a 0%, #1a0a2a 100%);
                color: #fff;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                margin: 0;
                padding: 20px;
            }
            .container {
                background: rgba(255,255,255,0.05);
                backdrop-filter: blur(10px);
                border-radius: 20px;
                padding: 40px;
                max-width: 700px;
                width: 100%;
                border: 1px solid rgba(255,255,255,0.1);
                box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            }
            h1 {
                text-align: center;
                font-size: 2.2em;
                margin-bottom: 5px;
                background: linear-gradient(45deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                text-shadow: none;
            }
            .subtitle {
                text-align: center;
                color: #888;
                margin-bottom: 25px;
                font-size: 0.8em;
            }
            .card {
                background: rgba(255,255,255,0.05);
                border-radius: 15px;
                padding: 20px;
                margin: 12px 0;
                border: 1px solid rgba(255,255,255,0.05);
            }
            .row {
                display: flex;
                justify-content: space-between;
                padding: 8px 0;
                border-bottom: 1px solid rgba(255,255,255,0.05);
            }
            .label { color: #aaa; }
            .value { font-weight: bold; }
            .tai { color: #6bcb77; }
            .xiu { color: #ff6b6b; }
            .prediction-box {
                text-align: center;
                padding: 20px;
                margin: 15px 0;
                border-radius: 15px;
                background: rgba(255,255,255,0.03);
            }
            .prediction-value {
                font-size: 3em;
                font-weight: 900;
                margin: 10px 0;
            }
            .confidence {
                font-size: 1.2em;
                color: #ffd93d;
            }
            .reason {
                color: #aaa;
                font-size: 0.85em;
                margin-top: 8px;
            }
            .advanced-box {
                background: rgba(77, 150, 255, 0.08);
                border: 1px solid rgba(77, 150, 255, 0.15);
                border-radius: 10px;
                padding: 12px 15px;
                margin: 12px 0;
                font-size: 0.9em;
            }
            .footer {
                text-align: center;
                color: #555;
                font-size: 0.75em;
                margin-top: 25px;
            }
            .badge {
                display: inline-block;
                background: #4d96ff;
                padding: 2px 10px;
                border-radius: 20px;
                font-size: 0.7em;
                margin-left: 8px;
            }
            .algo-list {
                display: flex;
                gap: 10px;
                justify-content: center;
                flex-wrap: wrap;
                margin: 10px 0;
            }
            .algo-tag {
                background: rgba(255,255,255,0.05);
                padding: 3px 12px;
                border-radius: 15px;
                font-size: 0.7em;
                border: 1px solid rgba(255,255,255,0.05);
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🎲 DỰ ĐOÁN TÀI XỈU</h1>
            <div class="subtitle">2 Thuật toán: Hoàng VIP + Advanced Engine</div>
            
            <div class="algo-list">
                <span class="algo-tag" style="border-color:#ffd93d;">👑 Hoàng VIP</span>
                <span class="algo-tag" style="border-color:#4d96ff;">🤖 Advanced</span>
            </div>
            
            <div class="prediction-box">
                <div style="color:#888; font-size:0.85em;">DỰ ĐOÁN PHIÊN ${d.phien_moi}</div>
                <div class="prediction-value ${d.du_doan === 'tài' ? 'tai' : 'xiu'}">
                    ${d.du_doan.toUpperCase()}
                </div>
                <div class="confidence">🎯 Độ tin cậy: ${d.do_tin_cay}</div>
                <div class="reason">📝 ${d.ly_do}</div>
            </div>

            <div class="card">
                <div class="row">
                    <span class="label">📌 Phiên</span>
                    <span class="value">${d.phien}</span>
                </div>
                <div class="row">
                    <span class="label">📊 Kết quả</span>
                    <span class="value ${d.ket_qua === 'tài' ? 'tai' : 'xiu'}">${d.ket_qua.toUpperCase()}</span>
                </div>
                <div class="row">
                    <span class="label">🎲 Xúc xắc</span>
                    <span class="value">${d.xuc_xac}</span>
                </div>
            </div>

            <div class="advanced-box">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                    <span style="font-weight:bold;">🤖 Advanced Engine</span>
                    <span class="badge">5 thuật toán</span>
                </div>
                <div style="display:flex; justify-content:space-between;">
                    <span>Dự đoán:</span>
                    <span class="${advPred.prediction === 1 ? 'tai' : (advPred.prediction === 0 ? 'xiu' : '')}">
                        ${advPred.prediction === 1 ? 'TÀI' : (advPred.prediction === 0 ? 'XỈU' : 'CHỜ')}
                    </span>
                </div>
                <div style="display:flex; justify-content:space-between;">
                    <span>Tin cậy:</span>
                    <span>${((advPred.confidence || 0) * 100).toFixed(1)}%</span>
                </div>
                <div style="font-size:0.75em; color:#888; margin-top:5px;">
                    ${(advPred.reasons || []).join(' • ') || 'Đang phân tích...'}
                </div>
            </div>

            <div class="footer">
                ⚡ Cập nhật mỗi 10 giây • ${predictor.history.length} phiên lịch sử
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('═══════════════════════════════════════');
    console.log('  🎲 DỰ ĐOÁN TÀI XỈU 🎲');
    console.log('═══════════════════════════════════════');
    console.log(`  ✅ Server chạy port ${PORT}`);
    console.log(`  👑 Hoàng VIP: Sẵn sàng`);
    console.log(`  🤖 Advanced Engine: Sẵn sàng`);
    console.log(`  📊 Lịch sử: ${predictor.history.length} phiên`);
    console.log(`  🔮 Dự đoán: ${currentPrediction.du_doan} (${currentPrediction.do_tin_cay})`);
    console.log('═══════════════════════════════════════');
    console.log(`  🌐 http://localhost:${PORT}`);
    console.log('═══════════════════════════════════════');
});
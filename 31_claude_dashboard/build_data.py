#!/usr/bin/env python3
"""Gera data/dashboard_data.js a partir dos CSVs em dataset/.

Regras de calculo (validadas por reconstrucao contra os rollups):
  - monthly_revenue.csv  == orders WHERE order_status == Delivered
  - product_summary.csv  == orders WHERE order_status != Cancelled
  - RECEITA OFICIAL      == soma de total_amount_usd dos pedidos Delivered
  - taxa de devolucao    == returned==1 sobre TODOS os pedidos
    (a coluna return_rate de monthly_revenue.csv e estruturalmente 0,0 nos
     75 meses porque so cobre linhas Delivered, onde returned e sempre 0)

Sem dependencias externas: apenas a stdlib.
"""

import csv
import json
import os
import sys
from collections import defaultdict, Counter
from datetime import datetime

BASE = os.path.dirname(os.path.abspath(__file__))
DATASET = os.path.join(BASE, "dataset")
OUTDIR = os.path.join(BASE, "data")

MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
         "Jul", "Ago", "Set", "Out", "Nov", "Dez"]


def load(name):
    with open(os.path.join(DATASET, name), encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def r2(x):
    return round(x + 0.0, 2)


def pct(part, whole):
    return r2(part / whole * 100) if whole else 0.0


def fmt(v):
    return "{:,.2f}".format(v).replace(",", "@").replace(".", ",").replace("@", ".")


def corte(rows, fn, ordenar_por="receita"):
    """Agrega por uma chave: pedidos, receita liquida, AOV e taxa de devolucao."""
    g = defaultdict(lambda: {"ped": 0, "gmv": 0.0, "liq": 0.0, "ped_liq": 0,
                             "ret": 0, "cli": set()})
    for o in rows:
        k = fn(o)
        if k is None:
            continue
        b = g[k]
        b["ped"] += 1
        b["gmv"] += o["_total"]
        b["ret"] += o["_ret"]
        b["cli"].add(o["customer_id"])
        if o["order_status"] == "Delivered":
            b["liq"] += o["_total"]
            b["ped_liq"] += 1
    out = []
    for k, b in g.items():
        out.append({
            "chave": k,
            "pedidos": b["ped"],
            "clientes": len(b["cli"]),
            "receita": r2(b["liq"]),
            "gmv": r2(b["gmv"]),
            "aov": r2(b["liq"] / b["ped_liq"]) if b["ped_liq"] else 0.0,
            "ret_pct": pct(b["ret"], b["ped"]),
        })
    out.sort(key=(lambda x: x["chave"]) if ordenar_por == "chave"
             else (lambda x: -x["receita"]))
    return out


def validar(delivered, nao_cancelado, monthly, products):
    """Confirma as duas regras de derivacao. Falha alto se o dataset mudar."""
    ag = defaultdict(lambda: [0, 0.0])
    for o in delivered:
        k = (o["year"], o["month"])
        ag[k][0] += 1
        ag[k][1] += o["_total"]
    ok = sum(1 for m in monthly
             if ag[(m["year"], m["month"])][0] == int(m["orders"])
             and abs(ag[(m["year"], m["month"])][1] - float(m["revenue_usd"])) < 0.5)
    if ok != len(monthly):
        sys.exit("FALHA: monthly_revenue.csv reproduzido em %d/%d meses. "
                 "A regra Delivered nao vale mais." % (ok, len(monthly)))

    ap = defaultdict(lambda: [0, 0.0])
    for o in nao_cancelado:
        k = (o["category"], o["product_name"])
        ap[k][0] += 1
        ap[k][1] += o["_total"]
    okp = sum(1 for p in products
              if ap[(p["category"], p["product_name"])][0] == int(p["total_orders"])
              and abs(ap[(p["category"], p["product_name"])][1]
                      - float(p["total_revenue_usd"])) < 0.5)
    if okp != len(products):
        sys.exit("FALHA: product_summary.csv reproduzido em %d/%d produtos. "
                 "A regra nao-Cancelled nao vale mais." % (okp, len(products)))

    print("validado: monthly_revenue %d/%d meses  |  product_summary %d/%d produtos"
          % (ok, len(monthly), okp, len(products)))


def main():
    orders = load("orders.csv")
    customers = load("customers.csv")
    monthly = load("monthly_revenue.csv")
    products = load("product_summary.csv")

    for o in orders:
        o["_total"] = float(o["total_amount_usd"])
        o["_sub"] = float(o["subtotal_usd"])
        o["_ret"] = int(o["returned"])
        o["_y"] = int(o["year"])
        o["_m"] = int(o["month"])
        o["_ym"] = "%04d-%02d" % (o["_y"], o["_m"])

    delivered = [o for o in orders if o["order_status"] == "Delivered"]
    nao_cancelado = [o for o in orders if o["order_status"] != "Cancelled"]
    cust = {c["customer_id"]: c for c in customers}

    validar(delivered, nao_cancelado, monthly, products)

    data = {}

    # ------------------------------------------------------------------ meta
    datas = [o["order_date"] for o in orders]
    data["meta"] = {
        "gerado_em": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "inicio": min(datas),
        "fim": max(datas),
        "n_pedidos": len(orders),
        "n_pedidos_liq": len(delivered),
        "n_clientes_base": len(customers),
        "n_clientes_ativos": len(set(o["customer_id"] for o in orders)),
        "n_produtos": len(products),
        "n_categorias": len(set(o["category"] for o in orders)),
        "ano_parcial": 2026,
        "ultimo_mes": max(o["_ym"] for o in orders),
    }

    # ------------------------------------------------------------------ kpis
    gmv = sum(o["_total"] for o in orders)
    liq = sum(o["_total"] for o in delivered)
    por_status = defaultdict(lambda: [0, 0.0])
    for o in orders:
        por_status[o["order_status"]][0] += 1
        por_status[o["order_status"]][1] += o["_total"]

    tot_ret = sum(o["_ret"] for o in orders)
    ordenado = sorted(o["_total"] for o in delivered)
    mediana = ordenado[len(ordenado) // 2]

    data["kpis"] = {
        "gmv": r2(gmv),
        "receita_liquida": r2(liq),
        "conversao_gmv": pct(liq, gmv),
        "aov": r2(liq / len(delivered)),
        "ticket_mediano": r2(mediana),
        "taxa_devolucao": pct(tot_ret, len(orders)),
        "n_devolvidos": tot_ret,
        "ponte": [
            {"rotulo": "GMV bruto", "valor": r2(gmv), "tipo": "total"},
            {"rotulo": "Cancelado", "valor": r2(-por_status["Cancelled"][1]), "tipo": "neg"},
            {"rotulo": "Devolvido", "valor": r2(-por_status["Returned"][1]), "tipo": "neg"},
            {"rotulo": "Em processam.", "valor": r2(-por_status["Processing"][1]), "tipo": "neg"},
            {"rotulo": "Receita realizada", "valor": r2(liq), "tipo": "total"},
        ],
    }

    # ----------------------------------------------------------------- tempo
    mensal_ag = defaultdict(lambda: {"liq": 0.0, "gmv": 0.0, "ped_liq": 0,
                                     "ped": 0, "ret": 0, "cli": set()})
    for o in orders:
        b = mensal_ag[o["_ym"]]
        b["gmv"] += o["_total"]
        b["ped"] += 1
        b["ret"] += o["_ret"]
        b["cli"].add(o["customer_id"])
        if o["order_status"] == "Delivered":
            b["liq"] += o["_total"]
            b["ped_liq"] += 1

    primeiro = {}
    for o in sorted(orders, key=lambda x: x["order_date"]):
        primeiro.setdefault(o["customer_id"], o["_ym"])
    novos_mes = Counter(primeiro.values())

    mensal_out = []
    for ym in sorted(mensal_ag):
        b = mensal_ag[ym]
        mensal_out.append({
            "ym": ym,
            "liq": r2(b["liq"]),
            "gmv": r2(b["gmv"]),
            "pedidos": b["ped"],
            "pedidos_liq": b["ped_liq"],
            "aov": r2(b["liq"] / b["ped_liq"]) if b["ped_liq"] else 0,
            "ret_pct": pct(b["ret"], b["ped"]),
            "clientes": len(b["cli"]),
            "novos": novos_mes.get(ym, 0),
        })

    anual_ag = defaultdict(lambda: {"liq": 0.0, "gmv": 0.0, "ped": 0, "ret": 0})
    for o in orders:
        b = anual_ag[o["_y"]]
        b["gmv"] += o["_total"]
        b["ped"] += 1
        b["ret"] += o["_ret"]
        if o["order_status"] == "Delivered":
            b["liq"] += o["_total"]
    anos = sorted(anual_ag)
    anual_out = []
    for i, a in enumerate(anos):
        b = anual_ag[a]
        prev = anual_ag[anos[i - 1]]["liq"] if i else None
        anual_out.append({
            "ano": a,
            "liq": r2(b["liq"]),
            "gmv": r2(b["gmv"]),
            "pedidos": b["ped"],
            "ret_pct": pct(b["ret"], b["ped"]),
            "yoy": r2((b["liq"] / prev - 1) * 100) if prev else None,
            "parcial": a == 2026,
        })

    saz = defaultdict(lambda: [0, 0.0])
    for o in orders:
        saz[o["_m"]][0] += 1
        saz[o["_m"]][1] += o["_total"]
    media_saz = sum(v[1] for v in saz.values()) / 12
    sazonal = [{"mes": m, "nome": MESES[m - 1], "pedidos": saz[m][0],
                "receita": r2(saz[m][1]), "indice": r2(saz[m][1] / media_saz * 100)}
               for m in sorted(saz)]

    q1 = defaultdict(float)
    for o in delivered:
        if o["quarter"] == "Q1":
            q1[o["_y"]] += o["_total"]
    q1_out = [{"ano": a, "receita": r2(q1[a])} for a in sorted(q1)]

    heat = defaultdict(float)
    for o in orders:
        heat[(o["_y"], o["_m"])] += o["_total"]
    heatmap = [{"ano": a, "valores": [r2(heat.get((a, m), 0)) for m in range(1, 13)]}
               for a in anos]

    data["tempo"] = {
        "mensal": mensal_out,
        "anual": anual_out,
        "sazonal": sazonal,
        "q1": q1_out,
        "heatmap": heatmap,
        "decomposicao": [
            {"rotulo": "Subtotal", "valor": r2(sum(o["_sub"] for o in orders)), "tipo": "total"},
            {"rotulo": "Desconto", "valor": r2(-sum(float(o["discount_amount_usd"]) for o in orders)), "tipo": "neg"},
            {"rotulo": "Frete", "valor": r2(sum(float(o["shipping_fee_usd"]) for o in orders)), "tipo": "pos"},
            {"rotulo": "Imposto", "valor": r2(sum(float(o["tax_amount_usd"]) for o in orders)), "tipo": "pos"},
            {"rotulo": "GMV bruto", "valor": r2(gmv), "tipo": "total"},
        ],
        "frete_gratis_pct": pct(sum(1 for o in orders if float(o["shipping_fee_usd"]) == 0), len(orders)),
    }

    data["desconto"] = corte(orders, lambda o: int(o["discount_pct"]), ordenar_por="chave")

    # -------------------------------------------------------------- catalogo
    cats = corte(orders, lambda o: o["category"])
    notas_cat = defaultdict(list)
    for o in orders:
        if o["customer_rating"]:
            notas_cat[o["category"]].append(float(o["customer_rating"]))
    for c in cats:
        v = notas_cat[c["chave"]]
        c["nota"] = r2(sum(v) / len(v)) if v else None

    prods = []
    for p in products:
        prods.append({
            "nome": p["product_name"],
            "cat": p["category"],
            "pedidos": int(p["total_orders"]),
            "receita": float(p["total_revenue_usd"]),
            "preco": float(p["avg_price"]),
            "nota": float(p["avg_rating"]),
            "ret_pct": float(p["return_rate"]),
            "entrega": float(p["avg_delivery_days"]),
            "desc_pct": float(p["avg_discount_pct"]),
        })
    prods.sort(key=lambda x: -x["receita"])
    total_prod = sum(p["receita"] for p in prods)
    acc = 0.0
    pareto = []
    for i, p in enumerate(prods, 1):
        acc += p["receita"]
        pareto.append({"n": i, "cum": r2(acc / total_prod * 100)})
    n80 = next(x["n"] for x in pareto if x["cum"] >= 80)

    data["catalogo"] = {
        "categorias": cats,
        "produtos": prods,
        "pareto": pareto,
        "n80": n80,
        "n80_pct": pct(n80, len(prods)),
        "nota_min": min(c["nota"] for c in cats if c["nota"]),
        "nota_max": max(c["nota"] for c in cats if c["nota"]),
        "cobertura_nota": pct(sum(1 for o in orders if o["customer_rating"]), len(delivered)),
        "preco_min": min(prods, key=lambda p: p["preco"]),
        "preco_max": max(prods, key=lambda p: p["preco"]),
    }

    # -------------------------------------------------------------- clientes
    def dim(fn):
        return corte(orders, lambda o: fn(cust[o["customer_id"]]))

    def faixa(c):
        d = int(c["age"]) // 10 * 10
        return "%d-%d" % (d, d + 9)

    freq = Counter(Counter(o["customer_id"] for o in orders).values())
    gasto = defaultdict(float)
    for o in delivered:
        gasto[o["customer_id"]] += o["_total"]
    ordenados = sorted(gasto.values(), reverse=True)
    n = len(ordenados)
    total_g = sum(ordenados)
    decis = [{"decil": d + 1,
              "pct": pct(sum(ordenados[int(n * d / 10):int(n * (d + 1) / 10)]), total_g)}
             for d in range(10)]

    coorte_ano = {c: int(m[:4]) for c, m in primeiro.items()}
    ativos = defaultdict(set)
    for o in orders:
        ativos[(coorte_ano[o["customer_id"]], o["_y"])].add(o["customer_id"])
    tamanho = Counter(coorte_ano.values())
    coortes = []
    for c in sorted(tamanho):
        linha = [pct(len(ativos.get((c, a), ())), tamanho[c]) if a >= c else None
                 for a in anos]
        coortes.append({"coorte": c, "n": tamanho[c], "linha": linha})

    churn_tier = defaultdict(lambda: [0, 0])
    for c in customers:
        churn_tier[c["membership_tier"]][0] += 1
        churn_tier[c["membership_tier"]][1] += int(c["churned"])
    dias_ch = [float(c["days_since_last_purchase"]) for c in customers if c["churned"] == "1"]
    dias_at = [float(c["days_since_last_purchase"]) for c in customers if c["churned"] == "0"]

    data["clientes"] = {
        "pais": dim(lambda c: c["country"]),
        "tier": dim(lambda c: c["membership_tier"]),
        "canal": dim(lambda c: c["acquisition_channel"]),
        "idade": corte(orders, lambda o: faixa(cust[o["customer_id"]]), ordenar_por="chave"),
        "genero": dim(lambda c: c["gender"]),
        "frequencia": [{"n": k, "clientes": v} for k, v in sorted(freq.items())],
        "freq_media": r2(len(orders) / len(set(o["customer_id"] for o in orders))),
        "decis": decis,
        "coortes": coortes,
        "anos": anos,
        "churn": {
            "total": sum(int(c["churned"]) for c in customers),
            "pct": pct(sum(int(c["churned"]) for c in customers), len(customers)),
            "por_tier": [{"tier": k, "n": v[0], "pct": pct(v[1], v[0])}
                         for k, v in sorted(churn_tier.items(), key=lambda x: -x[1][0])],
            "dias_churn_medio": r2(sum(dias_ch) / len(dias_ch)),
            "dias_ativo_medio": r2(sum(dias_at) / len(dias_at)),
            "dias_churn_min": min(dias_ch),
            "dias_ativo_max": max(dias_at),
        },
        "integridade": {
            "soma_spend_csv": r2(sum(float(c["total_spend_usd"]) for c in customers)),
            "soma_orders": r2(gmv),
            "aov_coerentes": sum(1 for c in customers
                                 if abs(float(c["total_spend_usd"]) / int(c["total_orders"])
                                        - float(c["avg_order_value_usd"])) < 0.02),
            "n": len(customers),
            "sem_pedidos": len(set(cust) - set(o["customer_id"] for o in orders)),
        },
    }

    # ------------------------------------------------------------- operacoes
    status = [{"status": k, "pedidos": v[0], "receita": r2(v[1]),
               "pct": pct(v[0], len(orders))}
              for k, v in sorted(por_status.items(), key=lambda x: -x[1][0])]

    notas_ent = defaultdict(list)
    for o in orders:
        if o["customer_rating"]:
            notas_ent[int(o["delivery_days"])].append(float(o["customer_rating"]))
    entrega = corte(orders, lambda o: int(o["delivery_days"]), ordenar_por="chave")
    for e in entrega:
        v = notas_ent[e["chave"]]
        e["nota"] = r2(sum(v) / len(v)) if v else None

    risco = sorted(prods, key=lambda p: -p["ret_pct"])

    data["operacoes"] = {
        "status": status,
        "entrega": entrega,
        "pagamento": corte(orders, lambda o: o["payment_method"]),
        "device": corte(orders, lambda o: o["device_used"]),
        "dow": corte(orders, lambda o: o["day_of_week"]),
        "pior_devolucao": risco[:8],
        "melhor_devolucao": risco[-8:][::-1],
        "ret_mediana": sorted(p["ret_pct"] for p in prods)[len(prods) // 2],
    }

    # ------------------------------------------------------------------ ruido
    def amplitude(rotulo, fn, minimo=200):
        g = defaultdict(lambda: [0, 0.0, 0])
        for o in orders:
            k = fn(o)
            if k is None:
                continue
            g[k][0] += 1
            g[k][1] += o["_total"]
            g[k][2] += o["_ret"]
        niveis = [(v[1] / v[0], v[2] / v[0] * 100) for v in g.values() if v[0] >= minimo]
        if len(niveis) < 2:
            return None
        aovs = [x[0] for x in niveis]
        rets = [x[1] for x in niveis]
        amp_aov = (max(aovs) - min(aovs)) / (sum(aovs) / len(aovs)) * 100
        amp_ret = max(rets) - min(rets)
        return {"dim": rotulo, "niveis": len(niveis),
                "amp_aov": r2(amp_aov), "amp_ret": r2(amp_ret),
                "veredito": "sem efeito" if amp_aov < 5 and amp_ret < 1.5 else "marginal"}

    testes = [
        amplitude("Device usado", lambda o: o["device_used"]),
        amplitude("Prazo de entrega", lambda o: o["delivery_days"]),
        amplitude("Dia da semana", lambda o: o["day_of_week"]),
        amplitude("Tier de assinatura", lambda o: cust[o["customer_id"]]["membership_tier"]),
        amplitude("Novo vs recorrente", lambda o: o["is_repeat_customer"]),
        amplitude("Canal de aquisicao", lambda o: cust[o["customer_id"]]["acquisition_channel"]),
        amplitude("Meio de pagamento", lambda o: o["payment_method"]),
        amplitude("Genero", lambda o: cust[o["customer_id"]]["gender"]),
    ]
    data["ruido"] = sorted([t for t in testes if t], key=lambda t: t["amp_aov"])

    # ----------------------------------------------------------------- saida
    os.makedirs(OUTDIR, exist_ok=True)
    destino = os.path.join(OUTDIR, "dashboard_data.js")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    with open(destino, "w", encoding="utf-8") as fh:
        fh.write("window.DASHBOARD_DATA = ")
        fh.write(payload)
        fh.write(";\n")

    kb = os.path.getsize(destino) / 1024
    print("OK  %s  (%.1f KB)" % (os.path.relpath(destino, BASE), kb))
    print("    GMV              US$ %14s" % fmt(gmv))
    print("    Receita liquida  US$ %14s  (%.1f%% do GMV)" % (fmt(liq), liq / gmv * 100))
    print("    AOV liquido      US$ %14s" % fmt(liq / len(delivered)))
    print("    Devolucao        %16.2f%%" % (tot_ret / len(orders) * 100))


if __name__ == "__main__":
    main()

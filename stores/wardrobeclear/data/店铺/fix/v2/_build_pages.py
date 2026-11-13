"""生成 4 个页面的新正文 + pageUpdate 变量文件。

依据：老板 2026-11-09 D26（USD 运费 4.99/30/25）+ D20（只退款不退货）
"""
import json
import re
import pathlib

B = pathlib.Path(r"data\店铺\fix\v2")
IDS = {
    "return-policy": "gid://shopify/Page/167011713257",
    "shipping-policy": "gid://shopify/Page/167011746025",
    "faq": "gid://shopify/Page/166767722729",
    "terms-of-service": "gid://shopify/Page/167011516649",
}


def rd(name):
    return (B / name).read_text(encoding="utf-8")


# 1) Return Policy -> D20 口径（原件在上级 fix 目录）
return_body = (B.parent / "refund_policy.v2.html").read_text(encoding="utf-8")

# 2) Shipping Policy -> 30 国 / USD 4.99-30-25
shipping_body = rd("shipping-policy.html")

# 3) FAQ -> 只替换 Returns 段
faq_old = rd("cur_faq.html")
new_returns = (
    "<h2>Returns</h2>\n"
    "<p>You can request a refund within 30 days of receiving your order, and you never need to send "
    'anything back. Email <a href="mailto:support@wardrobeclear.com">support@wardrobeclear.com</a> '
    "with your order number and a short description of the issue; we reply within 1 business day. "
    "For damaged, defective, or incorrect items we may ask for a photo. We process approved refunds "
    "within 5\u20137 business days (from your delivery date, or from approval for orders you have not "
    "received), and your bank may take another 3\u20135 business days to post the credit.</p>\n"
    '<p>For full details, see our <a href="/pages/return-policy">Refund Policy</a>.</p>\n\n'
)
pat = re.compile(r"<h2>Returns</h2>.*?(?=<h2>Order Changes</h2>)", re.S)
assert pat.search(faq_old), "FAQ Returns 段未找到"
faq_body = pat.sub(new_returns, faq_old)

# 4) Terms -> 4 处替换
terms = rd("cur_terms-of-service.html")
repl = [
    (
        "These Terms of Service are entered into between you and (\u201cCompany\u201d), "
        "doing business under the brand name \u201cwardrobeclear\u201d.",
        'These Terms of Service are entered into between you and WardrobeClear ("we", "us", "our"), '
        "doing business under the brand name wardrobeclear.",
    ),
    (
        "We accept a variety of payment methods, including credit/debit cards, PayPal, "
        "and other available payment systems.",
        "The payment methods available to you are shown at checkout.",
    ),
    (
        "All prices on our website are listed in USD, and include applicable taxes unless "
        "otherwise stated. Shipping costs will be calculated during checkout.",
        "All prices on our website are listed in US dollars (USD), and include applicable duties "
        "and taxes unless otherwise stated. Shipping costs are calculated at checkout.",
    ),
    (
        "Refer to our Return Policy for details on conditions for returns and refunds. "
        "Refunds will be processed to the original payment method, and you are responsible for "
        "return shipping unless the return is due to a defect or error on our part.",
        "Refer to our Refund Policy for details on how refunds work. We do not require you to ship "
        "anything back, and we do not charge return shipping. Approved refunds are processed to the "
        "original payment method within 5\u20137 business days, plus 3\u20135 business days for your "
        "bank to post the credit.",
    ),
]
term_hits = []
for old, new in repl:
    n = terms.count(old)
    term_hits.append(n)
    assert n == 1, f"Terms 替换片段命中 {n} 次: {old[:60]}"
    terms = terms.replace(old, new)

bodies = {
    "return-policy": return_body,
    "shipping-policy": shipping_body,
    "faq": faq_body,
    "terms-of-service": terms,
}

for handle, body in bodies.items():
    (B / f"new_{handle}.html").write_text(body, encoding="utf-8")
    (B / f"vars_{handle}.json").write_text(
        json.dumps({"id": IDS[handle], "page": {"body": body}}, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"{handle:<18} len={len(body):<6} vars={handle}.json")

print("terms replacements:", term_hits)

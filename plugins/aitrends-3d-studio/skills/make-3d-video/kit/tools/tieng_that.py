"""tools/tieng_that.py — 7.4.0: tiếng máy tạo nào đã có bản thu thật thay được. Dùng chung cho plan_shots.py (gợi ý, cú giật) và canh_bao.py (C14).
Người dùng 24/12/2026: không dùng tiếng máy tạo nữa, chỉ dùng bản thu thật. Tên bên phải nghe thử: python audio/sfx.py --list"""
import json, os
THAY = {"cua_go_ket": "thu_cua_ket", "go_cua": "thu_go_mot", "then_cua": "thu_go_mot", "giuong_ket": "thu_giuong_ket", "vong_ket": "thu_giuong_ket", "hoi_tho": "thu_kho_khe", "ho_sac": "thu_be_hop_khi", "nac": "thu_tre_khoc", "scream": "thu_tre_het",
        "het_duoi_nuoc": "thu_bot_nuoc", "bot_troi": "thu_bot_nuoc", "loi_nuoc": "thu_loi_nuoc", "pond_under": "thu_duoi_nuoc", "nuoc_oc": "thu_bot_nuoc", "chan_dat": "thu_buoc_dat", "chan_uot": "thu_chan_gach", "footstep": "thu_buoc_dat",
        "vai_sot_soat": "thu_chan_sot_soat", "vuot_toc": "thu_chan_sot_soat", "xoa_dau": "thu_chan_sot_soat", "giot_nuoc": "thu_giot", "bep_rom": "thu_lua_nho", "cho_sua_xa": "thu_cho_xa", "wind": "thu_gio_lau", "roomtone": "thu_gio_khe_cua",
        "night": "that_ech_dem", "ve_sau": "that_ve_sau", "stinger": "thu_giat", "hit": "thu_giat", "impact": "thu_giat", "tom": "thu_nga_nuoc", "tom_to": "thu_nuoc_vang", "riser": "thu_vi_cam_len", "drone_ma": "thu_gio_khe_cua",
        "bao_go": "thu_bao_go", "cham_go": "thu_thuoc_rung", "go_do": "thu_van_do", "chuong_xe_dap": "thu_xe_dap"}
_R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio", "real")
def that():
    """tên mọi bản thu thật có trong kho"""
    r = set()
    for f in ("real.json", "dong_tac.json"):
        p = os.path.join(_R, f)
        if os.path.exists(p): r |= set(json.load(open(p, encoding="utf-8")))
    return r
la_that = lambda ten, kho: ten in kho or "/" in str(ten) or "." in str(ten)   # tệp riêng của dự án: người làm tự chịu, thường là bản thu của người dùng

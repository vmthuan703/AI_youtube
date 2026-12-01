// engine/vi_words.js — 3.3.0 Vietnamese sign words. On a "lang": "vi" project textTex() passes every sign through viText(), so the
// existing sets show Vietnamese shop signs, menus and school banners without touching each set. No imports (kit3d imports this).
export const isVIcfg = (cfg) => !!cfg && cfg.lang === 'vi';
const D = {
  'AIRPORT': 'SÂN BAY', 'ARCADE': 'TRÒ CHƠI ĐIỆN TỬ', 'BAKERY': 'TIỆM BÁNH', 'BAR': 'QUÁN BIA', 'BARBER SHOP': 'CẮT TÓC', 'BOOKS': 'NHÀ SÁCH',
  'BOOKS & RECORDS': 'SÁCH · BĂNG ĐĨA', 'BURGERS': 'BÁNH MÌ', 'BUS STOP': 'ĐIỂM DỪNG XE BUÝT', 'CAFE': 'CÀ PHÊ', 'COFFEE': 'CÀ PHÊ', 'DINER': 'QUÁN CƠM',
  'MAPLE DINER': 'CƠM BÌNH DÂN', 'DONUTS': 'BÁNH RÁN', 'DRINKS': 'GIẢI KHÁT', 'EXIT': 'LỐI RA', 'EMERGENCY': 'CẤP CỨU', 'FIRST BANK': 'NGÂN HÀNG',
  'FLOWERS': 'HOA TƯƠI', 'FRESH MART': 'SIÊU THỊ MINI', 'FROZEN': 'ĐỒ ĐÔNG LẠNH', 'FRUIT': 'TRÁI CÂY', 'DAIRY': 'SỮA', 'SNACKS': 'BÁNH KẸO',
  'HOTEL': 'KHÁCH SẠN', 'ICE CREAM': 'KEM', 'MENU': 'THỰC ĐƠN', 'NIGHT NOODLES': 'PHỞ ĐÊM', 'NOODLES': 'BÚN PHỞ', 'OPEN': 'MỞ CỬA', 'PHARMACY': 'NHÀ THUỐC',
  'PHONE FIX': 'SỬA ĐIỆN THOẠI', 'PIZZA': 'BÁNH MÌ', 'S HARDWARE': 'ĐIỆN NƯỚC', 'SHOP': 'TẠP HOÁ', 'SOUP': 'CHÁO', 'SWEET PEA BAKERY': 'BÁNH NGỌT',
  'TEA': 'TRÀ ĐÁ', 'TRAVEL': 'DU LỊCH', 'NOW PLAYING': 'ĐANG CHIẾU', 'NOW SHOWING': 'ĐANG CHIẾU', 'RIALTO': 'RẠP CHIẾU PHIM', 'HARBOR': 'BẾN CẢNG',
  'CENTRAL STATION': 'GA TRUNG TÂM', 'CENTRAL': 'TRUNG TÂM', 'LINE 2  CENTRAL': 'TUYẾN 2  TRUNG TÂM', 'NORTH PARK': 'CÔNG VIÊN', 'SCHOOL BUS': 'XE ĐƯA ĐÓN',
  'STOP': 'DỪNG', 'GUEST': 'KHÁCH', 'TODAY': 'HÔM NAY', 'RESULTS': 'KẾT QUẢ', 'LUNCH': 'CĂNG TIN', 'READ': 'ĐỌC SÁCH', 'QUIET PLEASE': 'GIỮ TRẬT TỰ',
  'WASH YOUR HANDS': 'RỬA TAY SẠCH', 'SAFETY FIRST': 'AN TOÀN LÀ TRÊN HẾT', 'PRINCIPAL': 'HIỆU TRƯỞNG', 'DETENTION': 'PHÒNG KỶ LUẬT', 'CIRCULATION': 'MƯỢN SÁCH',
  'GO EAGLES': 'CỐ LÊN 12A!', 'EAGLES': '12A', 'EAGLES PRIDE': 'TỰ HÀO 12A', 'EAGLES STRENGTH': 'RÈN SỨC KHOẺ', 'EAGLES MARCHING BAND': 'ĐỘI KÈN',
  'HOME OF THE EAGLES': 'TRƯỜNG THPT', 'EASTBROOK HIGH': 'TRƯỜNG THPT', 'LINCOLN HIGH SCHOOL': 'TRƯỜNG THPT', 'MAPLE FALLS HIGH SCHOOL': 'TRƯỜNG THPT',
  'MAPLE FALLS': 'PHƯỜNG 3', 'FRIDAY NIGHT': 'TỐI THỨ SÁU', 'DIPLOMA': 'BẰNG TỐT NGHIỆP', 'VOTE!': 'BẦU LỚP TRƯỞNG!', 'GIVE THANKS': 'CẢM ƠN',
  'CHEMISTRY  UNIT 4 TEST': 'HOÁ HỌC  KIỂM TRA 1 TIẾT', 'PERIODIC TABLE OF THE ELEMENTS': 'BẢNG TUẦN HOÀN CÁC NGUYÊN TỐ HOÁ HỌC', 'SKATE': 'ĐI HỌC VUI',
  'NOODLES  5': 'PHỞ BÒ  35K', 'DUMPLINGS  4': 'BÁNH BAO  15K', 'SKEWERS  3': 'NEM NƯỚNG  20K', 'PHO  $8': 'PHỞ  35K', 'COFFEE   3': 'CÀ PHÊ SỮA  20K',
  'ESPRESSO  3': 'CÀ PHÊ ĐEN  15K', 'LATTE   4': 'BẠC XỈU  25K', 'LATTE  4.5': 'BẠC XỈU  25K', 'TEA   3': 'TRÀ ĐÁ  5K', 'CAKE   5': 'BÁNH FLAN  15K',
  'COCOA  4': 'CA CAO  20K', 'CROISSANT  3': 'BÁNH MÌ  20K', 'QUALIFIER': 'VÒNG LOẠI',
};
// one sign line (or several, split by \n) → Vietnamese when the whole line is known; otherwise unchanged
export function viText(str) {
  if (typeof str !== 'string') return str;
  return str.split('\n').map(l => { const k = l.trim().toUpperCase(), n = k.match(/^(\d+\s+)(.+)$/); return D[k] ?? (n && D[n[2]] ? n[1] + D[n[2]] : l); }).join('\n');
}

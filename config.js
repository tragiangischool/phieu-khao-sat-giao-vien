/**
 * CẤU HÌNH PHIẾU KHẢO SÁT ĐÁNH GIÁ GIÁO VIÊN
 * -------------------------------------------------------------------------
 * Bạn có thể chỉnh sửa trực tiếp file này (hoặc dùng trang admin.html ->
 * Chỉnh sửa GV rồi tải lại file config.js) để thay đổi thông tin trường,
 * khối, lớp, danh sách giáo viên, tiêu chí đánh giá hoặc kết nối Google Sheets.
 */

window.SURVEY_CONFIG = {
  // Thông tin chung của trường & phiếu khảo sát
  school: {
    name: "Hệ thống trường Hội nhập Quốc tế iSchool",
    badge: "Khảo sát chất lượng giáo dục",
    title: "PHIẾU KHẢO SÁT ĐỘ HÀI LÒNG CỦA PHỤ HUYNH VỀ GIÁO VIÊN",
    className: "LỚP KINDY 5.2",
    term: "HKI • NĂM HỌC 2023 - 2024",
    logoText: "iS", // Hoặc điền URL ảnh logo vào logoUrl
    logoUrl: "",
    privacyNote:
      "Phiếu khảo sát hoàn toàn ẩn danh. Hệ thống không tự động thu thập tên hay email của Quý phụ huynh trừ khi Quý phụ huynh chủ động cung cấp.",
    welcomeParagraphs: [
      "Hệ thống trường Hội nhập Quốc tế iSchool chân thành cảm ơn Quý phụ huynh đã tin tưởng lựa chọn iSchool được đồng hành cùng quý vị trong việc chăm sóc và giáo dục con trẻ.",
      "Bên cạnh vai trò rất lớn của trường học, gia đình cũng có tầm hưởng nhất định đến sự nghiệp giáo dục thế hệ trẻ. Vì vậy, nhà trường thực hiện bảng khảo sát độ hài lòng của phụ huynh học sinh về giáo viên đứng lớp nhằm cải thiện và nâng cao hơn nữa chất lượng chăm sóc và giáo dục trẻ.",
      "Nhà trường kính mong Quý phụ huynh dành ít phút thời gian quý báu để hoàn thành phiếu khảo sát này. Chân thành cảm ơn Quý phụ huynh và kính chúc Quý phụ huynh sức khỏe, thành công!"
    ],
    thankYouTitle: "Xin chân thành cảm ơn Quý phụ huynh!",
    thankYouMessage:
      "Ý kiến đóng góp quý báu của Quý phụ huynh đã được ghi nhận. Đây là động lực để nhà trường và đội ngũ giáo viên ngày càng hoàn thiện chất lượng chăm sóc và giảng dạy."
  },

  // Tùy chọn gửi dữ liệu (Google Apps Script Web App)
  submission: {
    webhookUrl:
      "https://script.google.com/macros/s/AKfycbzFPhuwMPP1HhbnZNfJGj5qm7cnZhoWswiyYwxqgOuvFKk_BO-uPxSI4aN5SDWvNrMh/exec"
  },

  // Thang điểm đánh giá (5 mức chuẩn)
  ratingScale: [
    { value: 10, label: "Hoàn toàn hài lòng", shortLabel: "10đ", color: "emerald" },
    { value: 9, label: "Hài lòng", shortLabel: "9đ", color: "teal" },
    { value: 8, label: "Bình thường", shortLabel: "8đ", color: "amber" },
    { value: 7, label: "Không hài lòng", shortLabel: "7đ", color: "orange" },
    { value: 0, label: "Hoàn toàn không hài lòng", shortLabel: "0đ", color: "rose" }
  ],

  // Bộ tiêu chí theo nhóm giáo viên
  criteriaSets: {
    homeroom: [
      "Gần gũi, tôn trọng, trung thực và hợp tác với phụ huynh trong công tác giáo dục học sinh suốt cả năm học.",
      "Giao tiếp, ứng xử với học sinh một cách mẫu mực, ân cần, tình cảm, tôn trọng, công bằng; đồng thời tạo mối quan hệ thân thiện giữa thầy và trò.",
      "Tổ chức tốt giờ ăn, giờ ngủ khiến học sinh ăn ngon miệng, ngủ sâu giấc, vệ sinh cá nhân tốt.",
      "Môi trường giáo dục thân thiện, luôn sáng tạo, học sinh ham học, yêu thích trường, lớp.",
      "Tổ chức các hoạt động học tập trong lớp, ngoài trời đa dạng, phong phú, luôn tạo hứng khởi cho các em trong quá trình học (PH cảm nhận qua HS).",
      "Giáo viên áp dụng công nghệ thông tin vào giảng dạy và học tập một cách có hiệu quả (PH cảm nhận qua học sinh).",
      "Quan tâm đến sự tiến bộ trong học tập và rèn luyện nhân cách của học sinh.",
      "Tổ chức cho học sinh tham gia chương trình tham quan dã ngoại đầy đủ, có hiệu quả.",
      "Khen ngợi, khích lệ các hoạt động tích cực của học sinh dưới nhiều hình thức (PH cảm nhận qua HS).",
      "Học sinh ra về đầu tóc, đồ dùng sắp xếp gọn gàng; duy trì kỹ năng chào thầy cô giáo (trước khi ra về) và quý bậc ông, bà, bố, mẹ (khi đến đón trẻ)."
    ],
    subject: [
      "Gần gũi, tôn trọng, trung thực và hợp tác với phụ huynh trong công tác giáo dục học sinh suốt cả năm học.",
      "Giao tiếp, ứng xử với học sinh một cách mẫu mực, ân cần, tình cảm, tôn trọng, công bằng.",
      "Tạo mối quan hệ thân thiện giữa thầy và trò.",
      "Môi trường giáo dục thân thiện, luôn sáng tạo, học sinh ham học, yêu thích trường, lớp.",
      "Tổ chức các hoạt động học tập trong lớp, ngoài trời đa dạng, phong phú, luôn tạo hứng khởi cho các em trong quá trình học (PH cảm nhận qua HS).",
      "Giáo viên áp dụng công nghệ thông tin vào giảng dạy và học tập một cách có hiệu quả (PH cảm nhận qua học sinh).",
      "Quan tâm đến sự tiến bộ trong học tập và rèn luyện nhân cách của học sinh.",
      "Phối hợp GVCN tổ chức cho học sinh tham gia chương trình ngoại khóa hiệu quả.",
      "Khen ngợi, khích lệ các hoạt động tích cực của học sinh dưới nhiều hình thức (PH cảm nhận qua HS).",
      "Phối hợp GVCN nhắc nhở học sinh rèn luyện ý thức gọn gàng, ngăn nắp, lễ phép."
    ]
  },

  // Khối & Lớp mặc định khi mở phiếu
  defaultGradeLevelId: "mam-non",
  defaultClassId: "kindy-5-2",

  // Danh sách các Khối -> Lớp -> Giáo viên (có thể chỉnh sửa tên lớp & giáo viên trong admin.html)
  gradeLevels: [
    {
      id: "mam-non",
      name: "Mầm non",
      classes: [
        {
          id: "kindy-5-2",
          name: "LỚP KINDY 5.2",
          teachers: [
            {
              id: "gv-1",
              role: "GV Chủ nhiệm",
              name: "Nguyễn Thị Hoài Thương",
              phone: "0763.606.484",
              avatarUrl: "images/gv-1.jpg",
              criteriaType: "homeroom",
              required: true
            },
            {
              id: "gv-2",
              role: "GV Chủ nhiệm",
              name: "Cao Thị Thủy",
              phone: "0384.423.737",
              avatarUrl: "images/gv-2.jpg",
              criteriaType: "homeroom",
              required: true
            },
            {
              id: "gv-3",
              role: "GVBM Tiếng Anh",
              name: "Đoàn Lệ Thủy",
              phone: "0702.466.440",
              avatarUrl: "images/gv-3.jpg",
              criteriaType: "subject",
              required: true
            },
            {
              id: "gv-4",
              role: "GV Tiếng Anh Nước Ngoài",
              name: "Villanueva Mel Calirner",
              phone: "0396.925.174",
              avatarUrl: "images/gv-4.jpg",
              criteriaType: "subject",
              required: true
            },
            {
              id: "gv-5",
              role: "GV Mỹ thuật",
              name: "Lê Tiến Duật",
              phone: "0935.128.767",
              avatarUrl: "images/gv-5.jpg",
              criteriaType: "subject",
              required: true
            },
            {
              id: "gv-6",
              role: "GV Thể dục",
              name: "Phạm Chí Thanh",
              phone: "0935.784.767",
              avatarUrl: "images/gv-6.jpg",
              criteriaType: "subject",
              required: true
            },
            {
              id: "gv-7",
              role: "GV Thể dục",
              name: "Trần Quang Nghĩa",
              phone: "0935.414.246",
              avatarUrl: "images/gv-7.jpg",
              criteriaType: "subject",
              required: true
            },
            {
              id: "gv-8",
              role: "GV Âm nhạc",
              name: "Nguyễn Thế Vũ",
              phone: "0889.900.332",
              avatarUrl: "images/gv-8.jpg",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "kindy-4-1",
          name: "LỚP KINDY 4.1",
          teachers: [
            {
              id: "k41-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Kindy 4.1",
              phone: "",
              avatarUrl: "",
              criteriaType: "homeroom",
              required: true
            },
            {
              id: "k41-gv-2",
              role: "GVBM Tiếng Anh",
              name: "Giáo viên Tiếng Anh Kindy 4.1",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "kindy-3-1",
          name: "LỚP KINDY 3.1",
          teachers: [
            {
              id: "k31-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Kindy 3.1",
              phone: "",
              avatarUrl: "",
              criteriaType: "homeroom",
              required: true
            }
          ]
        }
      ]
    },
    {
      id: "tieu-hoc",
      name: "Tiểu học",
      classes: [
        {
          id: "lop-1a",
          name: "LỚP 1A",
          teachers: [
            {
              id: "1a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 1A",
              phone: "",
              avatarUrl: "",
              criteriaType: "homeroom",
              required: true
            },
            {
              id: "1a-gv-2",
              role: "GVBM Tiếng Anh",
              name: "Giáo viên Tiếng Anh Lớp 1A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "lop-2a",
          name: "LỚP 2A",
          teachers: [
            {
              id: "2a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 2A",
              phone: "",
              avatarUrl: "",
              criteriaType: "homeroom",
              required: true
            }
          ]
        },
        {
          id: "lop-3a",
          name: "LỚP 3A",
          teachers: [
            {
              id: "3a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 3A",
              phone: "",
              avatarUrl: "",
              criteriaType: "homeroom",
              required: true
            }
          ]
        },
        {
          id: "lop-4a",
          name: "LỚP 4A",
          teachers: [
            {
              id: "4a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 4A",
              phone: "",
              avatarUrl: "",
              criteriaType: "homeroom",
              required: true
            }
          ]
        },
        {
          id: "lop-5a",
          name: "LỚP 5A",
          teachers: [
            {
              id: "5a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 5A",
              phone: "",
              avatarUrl: "",
              criteriaType: "homeroom",
              required: true
            }
          ]
        }
      ]
    },
    {
      id: "thcs",
      name: "Trung học cơ sở",
      classes: [
        {
          id: "lop-6a",
          name: "LỚP 6A",
          teachers: [
            {
              id: "6a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 6A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            },
            {
              id: "6a-gv-2",
              role: "GVBM Tiếng Anh",
              name: "Giáo viên Tiếng Anh Lớp 6A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "lop-7a",
          name: "LỚP 7A",
          teachers: [
            {
              id: "7a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 7A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "lop-8a",
          name: "LỚP 8A",
          teachers: [
            {
              id: "8a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 8A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "lop-9a",
          name: "LỚP 9A",
          teachers: [
            {
              id: "9a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 9A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        }
      ]
    },
    {
      id: "thpt",
      name: "Trung học phổ thông",
      classes: [
        {
          id: "lop-10a",
          name: "LỚP 10A",
          teachers: [
            {
              id: "10a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 10A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            },
            {
              id: "10a-gv-2",
              role: "GVBM Tiếng Anh",
              name: "Giáo viên Tiếng Anh Lớp 10A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "lop-11a",
          name: "LỚP 11A",
          teachers: [
            {
              id: "11a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 11A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        },
        {
          id: "lop-12a",
          name: "LỚP 12A",
          teachers: [
            {
              id: "12a-gv-1",
              role: "GV Chủ nhiệm",
              name: "Giáo viên Chủ nhiệm Lớp 12A",
              phone: "",
              avatarUrl: "",
              criteriaType: "subject",
              required: true
            }
          ]
        }
      ]
    }
  ],

  // Danh sách giáo viên mặc định (giữ tương thích ngược)
  teachers: [
    {
      id: "gv-1",
      role: "GV Chủ nhiệm",
      name: "Nguyễn Thị Hoài Thương",
      phone: "0763.606.484",
      avatarUrl: "images/gv-1.jpg",
      criteriaType: "homeroom",
      required: true
    },
    {
      id: "gv-2",
      role: "GV Chủ nhiệm",
      name: "Cao Thị Thủy",
      phone: "0384.423.737",
      avatarUrl: "images/gv-2.jpg",
      criteriaType: "homeroom",
      required: true
    },
    {
      id: "gv-3",
      role: "GVBM Tiếng Anh",
      name: "Đoàn Lệ Thủy",
      phone: "0702.466.440",
      avatarUrl: "images/gv-3.jpg",
      criteriaType: "subject",
      required: true
    },
    {
      id: "gv-4",
      role: "GV Tiếng Anh Nước Ngoài",
      name: "Villanueva Mel Calirner",
      phone: "0396.925.174",
      avatarUrl: "images/gv-4.jpg",
      criteriaType: "subject",
      required: true
    },
    {
      id: "gv-5",
      role: "GV Mỹ thuật",
      name: "Lê Tiến Duật",
      phone: "0935.128.767",
      avatarUrl: "images/gv-5.jpg",
      criteriaType: "subject",
      required: true
    },
    {
      id: "gv-6",
      role: "GV Thể dục",
      name: "Phạm Chí Thanh",
      phone: "0935.784.767",
      avatarUrl: "images/gv-6.jpg",
      criteriaType: "subject",
      required: true
    },
    {
      id: "gv-7",
      role: "GV Thể dục",
      name: "Trần Quang Nghĩa",
      phone: "0935.414.246",
      avatarUrl: "images/gv-7.jpg",
      criteriaType: "subject",
      required: true
    },
    {
      id: "gv-8",
      role: "GV Âm nhạc",
      name: "Nguyễn Thế Vũ",
      phone: "0889.900.332",
      avatarUrl: "images/gv-8.jpg",
      criteriaType: "subject",
      required: true
    }
  ],

  // Câu hỏi góp ý cuối phiếu
  feedbackQuestion: {
    label:
      "Góp ý cụ thể của Quý phụ huynh để nâng cao chất lượng chăm sóc và giáo dục tại Trường (nếu có):",
    placeholder:
      "Chia sẻ thêm cảm nhận, đề xuất hoặc lời nhắn gửi đến nhà trường và các thầy cô...",
    required: false
  }
};

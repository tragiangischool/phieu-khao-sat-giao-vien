/**
 * CẤU HÌNH PHIẾU KHẢO SÁT ĐÁNH GIÁ GIÁO VIÊN
 * -------------------------------------------------------------------------
 * - Khối: chỉ còn Mầm non và Tiểu học.
 * - Mỗi lớp có bộ câu hỏi riêng tại gradeLevels[].classes[].criteria
 *     { homeroom: [...câu hỏi cho GV chủ nhiệm...], subject: [...câu hỏi cho GV bộ môn...] }
 *   Nếu một lớp không có mục "criteria" thì dùng bộ câu hỏi chung criteriaSets bên dưới.
 * - Có thể sửa trực tiếp file này, hoặc dùng admin.html -> Khối, Lớp & Giáo viên /
 *   Câu hỏi khảo sát rồi bấm "Tải config.js".
 * - Khi đổi cấu trúc lớn, tăng configVersion để trình duyệt bỏ cấu hình cũ đã lưu.
 */

window.SURVEY_CONFIG = {
  "configVersion": 4,
  "school": {
    "name": "Hệ thống trường Hội nhập Quốc tế iSchool",
    "badge": "Khảo sát chất lượng giáo dục",
    "title": "PHIẾU KHẢO SÁT ĐỘ HÀI LÒNG CỦA PHỤ HUYNH VỀ GIÁO VIÊN",
    "className": "LỚP KINDY 5.2",
    "term": "HKI • NĂM HỌC 2023 - 2024",
    "logoText": "iS",
    "logoUrl": "",
    "privacyNote": "Phiếu khảo sát hoàn toàn ẩn danh. Hệ thống không tự động thu thập tên hay email của Quý phụ huynh trừ khi Quý phụ huynh chủ động cung cấp.",
    "welcomeParagraphs": [
      "Hệ thống trường Hội nhập Quốc tế iSchool chân thành cảm ơn Quý phụ huynh đã tin tưởng lựa chọn iSchool được đồng hành cùng quý vị trong việc chăm sóc và giáo dục con trẻ.",
      "Bên cạnh vai trò rất lớn của trường học, gia đình cũng có tầm hưởng nhất định đến sự nghiệp giáo dục thế hệ trẻ. Vì vậy, nhà trường thực hiện bảng khảo sát độ hài lòng của phụ huynh học sinh về giáo viên đứng lớp nhằm cải thiện và nâng cao hơn nữa chất lượng chăm sóc và giáo dục trẻ.",
      "Nhà trường kính mong Quý phụ huynh dành ít phút thời gian quý báu để hoàn thành phiếu khảo sát này. Chân thành cảm ơn Quý phụ huynh và kính chúc Quý phụ huynh sức khỏe, thành công!"
    ],
    "thankYouTitle": "Xin chân thành cảm ơn Quý phụ huynh!",
    "thankYouMessage": "Ý kiến đóng góp quý báu của Quý phụ huynh đã được ghi nhận. Đây là động lực để nhà trường và đội ngũ giáo viên ngày càng hoàn thiện chất lượng chăm sóc và giảng dạy."
  },
  "submission": {
    "webhookUrl": "https://script.google.com/macros/s/AKfycbwtXqFaRnaK9tU1IsqpNJq-dUXOvtVUDpZwP8hDu4L2LqElJe7hWO-cj0zeRvdxpEmq/exec"
  },
  "ratingScale": [
    {
      "value": 10,
      "label": "Hoàn toàn hài lòng",
      "shortLabel": "10đ",
      "color": "emerald"
    },
    {
      "value": 9,
      "label": "Hài lòng",
      "shortLabel": "9đ",
      "color": "teal"
    },
    {
      "value": 8,
      "label": "Bình thường",
      "shortLabel": "8đ",
      "color": "amber"
    },
    {
      "value": 7,
      "label": "Không hài lòng",
      "shortLabel": "7đ",
      "color": "orange"
    },
    {
      "value": 0,
      "label": "Hoàn toàn không hài lòng",
      "shortLabel": "0đ",
      "color": "rose"
    }
  ],
  "criteriaSets": {
    "homeroom": [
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
    "subject": [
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
  "defaultGradeLevelId": "mam-non",
  "defaultClassId": "kindy-5-2",
  "gradeLevels": [
    {
      "id": "mam-non",
      "name": "Mầm non",
      "classes": [
        {
          "id": "sunshine-1",
          "name": "LỚP SUNSHINE 1",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "sunshine-1-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - SUNSHINE 1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "sunshine-1-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - SUNSHINE 1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "sunshine-1-gv-3",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 3 - SUNSHINE 1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "sunny-3",
          "name": "LỚP SUNNY 3",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "sunny-3-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - SUNNY 3",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "sunny-3-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - SUNNY 3",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "nursery-1",
          "name": "LỚP NURSERY 1",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "nursery-1-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - NURSERY 1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "nursery-1-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - NURSERY 1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "nursery-1-gv-3",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 3 - NURSERY 1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "kindy-3-1",
          "name": "LỚP KINDY 3.1",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "kindy-3-1-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - KINDY 3.1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "kindy-3-1-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - KINDY 3.1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "kindy-3-2",
          "name": "LỚP KINDY 3.2",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "kindy-3-2-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - KINDY 3.2",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "kindy-3-2-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - KINDY 3.2",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "kindy-4-1",
          "name": "LỚP KINDY 4.1",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "kindy-4-1-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - KINDY 4.1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "kindy-4-1-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - KINDY 4.1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "kindy-4-2",
          "name": "LỚP KINDY 4.2",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "kindy-4-2-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - KINDY 4.2",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "kindy-4-2-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - KINDY 4.2",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "kindy-5-1",
          "name": "LỚP KINDY 5.1",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "kindy-5-1-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 1 - KINDY 5.1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "kindy-5-1-gv-2",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm 2 - KINDY 5.1",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "kindy-5-2",
          "name": "LỚP KINDY 5.2",
          "teachers": [
            {
              "id": "gv-1",
              "role": "GV Chủ nhiệm",
              "name": "Nguyễn Thị Hoài Thương",
              "phone": "0763.606.484",
              "avatarUrl": "images/gv-1.jpg",
              "criteriaType": "homeroom",
              "required": true
            },
            {
              "id": "gv-2",
              "role": "GV Chủ nhiệm",
              "name": "Cao Thị Thủy",
              "phone": "0384.423.737",
              "avatarUrl": "images/gv-2.jpg",
              "criteriaType": "homeroom",
              "required": true
            },
            {
              "id": "gv-3",
              "role": "GVBM Tiếng Anh",
              "name": "Đoàn Lệ Thủy",
              "phone": "0702.466.440",
              "avatarUrl": "images/gv-3.jpg",
              "criteriaType": "subject",
              "required": true
            },
            {
              "id": "gv-4",
              "role": "GV Tiếng Anh Nước Ngoài",
              "name": "Villanueva Mel Calirner",
              "phone": "0396.925.174",
              "avatarUrl": "images/gv-4.jpg",
              "criteriaType": "subject",
              "required": true
            },
            {
              "id": "gv-5",
              "role": "GV Mỹ thuật",
              "name": "Lê Tiến Duật",
              "phone": "0935.128.767",
              "avatarUrl": "images/gv-5.jpg",
              "criteriaType": "subject",
              "required": true
            },
            {
              "id": "gv-6",
              "role": "GV Thể dục",
              "name": "Phạm Chí Thanh",
              "phone": "0935.784.767",
              "avatarUrl": "images/gv-6.jpg",
              "criteriaType": "subject",
              "required": true
            },
            {
              "id": "gv-7",
              "role": "GV Thể dục",
              "name": "Trần Quang Nghĩa",
              "phone": "0935.414.246",
              "avatarUrl": "images/gv-7.jpg",
              "criteriaType": "subject",
              "required": true
            },
            {
              "id": "gv-8",
              "role": "GV Âm nhạc",
              "name": "Nguyễn Thế Vũ",
              "phone": "0889.900.332",
              "avatarUrl": "images/gv-8.jpg",
              "criteriaType": "subject",
              "required": true
            }
          ],
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          }
        }
      ]
    },
    {
      "id": "tieu-hoc",
      "name": "Tiểu học",
      "classes": [
        {
          "id": "lop-1a",
          "name": "LỚP 1A",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "lop-1a-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm - 1A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-1a-gv-2",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 1 - 1A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-1a-gv-3",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 2 - 1A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-1a-gv-4",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 3 - 1A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "lop-2a",
          "name": "LỚP 2A",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "lop-2a-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm - 2A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-2a-gv-2",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 1 - 2A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-2a-gv-3",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 2 - 2A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-2a-gv-4",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 3 - 2A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "lop-3a",
          "name": "LỚP 3A",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "lop-3a-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm - 3A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-3a-gv-2",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 1 - 3A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-3a-gv-3",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 2 - 3A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-3a-gv-4",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 3 - 3A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "lop-3b",
          "name": "LỚP 3B",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "lop-3b-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm - 3B",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-3b-gv-2",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 1 - 3B",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-3b-gv-3",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 2 - 3B",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-3b-gv-4",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 3 - 3B",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "lop-4a",
          "name": "LỚP 4A",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "lop-4a-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm - 4A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-4a-gv-2",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 1 - 4A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-4a-gv-3",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 2 - 4A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-4a-gv-4",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 3 - 4A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            }
          ]
        },
        {
          "id": "lop-5a",
          "name": "LỚP 5A",
          "criteria": {
            "homeroom": [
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
            "subject": [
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
          "teachers": [
            {
              "id": "lop-5a-gv-1",
              "role": "GV Chủ nhiệm",
              "name": "GV Chủ nhiệm - 5A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "homeroom",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-5a-gv-2",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 1 - 5A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-5a-gv-3",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 2 - 5A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            },
            {
              "id": "lop-5a-gv-4",
              "role": "GV Bộ môn",
              "name": "GV Bộ môn 3 - 5A",
              "phone": "",
              "avatarUrl": "",
              "criteriaType": "subject",
              "required": true,
              "avatar": ""
            }
          ]
        }
      ]
    }
  ],
  "teachers": [
    {
      "id": "gv-1",
      "role": "GV Chủ nhiệm",
      "name": "Nguyễn Thị Hoài Thương",
      "phone": "0763.606.484",
      "avatarUrl": "images/gv-1.jpg",
      "criteriaType": "homeroom",
      "required": true
    },
    {
      "id": "gv-2",
      "role": "GV Chủ nhiệm",
      "name": "Cao Thị Thủy",
      "phone": "0384.423.737",
      "avatarUrl": "images/gv-2.jpg",
      "criteriaType": "homeroom",
      "required": true
    },
    {
      "id": "gv-3",
      "role": "GVBM Tiếng Anh",
      "name": "Đoàn Lệ Thủy",
      "phone": "0702.466.440",
      "avatarUrl": "images/gv-3.jpg",
      "criteriaType": "subject",
      "required": true
    },
    {
      "id": "gv-4",
      "role": "GV Tiếng Anh Nước Ngoài",
      "name": "Villanueva Mel Calirner",
      "phone": "0396.925.174",
      "avatarUrl": "images/gv-4.jpg",
      "criteriaType": "subject",
      "required": true
    },
    {
      "id": "gv-5",
      "role": "GV Mỹ thuật",
      "name": "Lê Tiến Duật",
      "phone": "0935.128.767",
      "avatarUrl": "images/gv-5.jpg",
      "criteriaType": "subject",
      "required": true
    },
    {
      "id": "gv-6",
      "role": "GV Thể dục",
      "name": "Phạm Chí Thanh",
      "phone": "0935.784.767",
      "avatarUrl": "images/gv-6.jpg",
      "criteriaType": "subject",
      "required": true
    },
    {
      "id": "gv-7",
      "role": "GV Thể dục",
      "name": "Trần Quang Nghĩa",
      "phone": "0935.414.246",
      "avatarUrl": "images/gv-7.jpg",
      "criteriaType": "subject",
      "required": true
    },
    {
      "id": "gv-8",
      "role": "GV Âm nhạc",
      "name": "Nguyễn Thế Vũ",
      "phone": "0889.900.332",
      "avatarUrl": "images/gv-8.jpg",
      "criteriaType": "subject",
      "required": true
    }
  ],
  "feedbackQuestion": {
    "label": "Góp ý cụ thể của Quý phụ huynh để nâng cao chất lượng chăm sóc và giáo dục tại Trường (nếu có):",
    "placeholder": "Chia sẻ thêm cảm nhận, đề xuất hoặc lời nhắn gửi đến nhà trường và các thầy cô...",
    "required": false
  }
};

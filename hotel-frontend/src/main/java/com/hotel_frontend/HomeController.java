package com.hotel_frontend;

import java.util.Locale;
import java.util.Map;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class HomeController {
    private record Member(String name, String file) {}

    private static final Map<String, Member> MEMBERS = Map.of(
        "mayuri", new Member("Mayuri Dashpute", "member1"),
        "aravind", new Member("Aravind Gaje", "member2"),
        "jeevan", new Member("Jeevan Kumar", "member3"),
        "shruti", new Member("Shruti Kabadi", "member4"),
        "tanvi", new Member("Tanvi Bhave", "member5")
    );

    @GetMapping("/")
    public String home() {
        return "home";
    }

    @GetMapping("/member/{memberKey}")
    public String memberPage(@PathVariable String memberKey, Model model) {
        return memberView(memberKey, model, null);
    }

    @GetMapping("/member/{memberKey}/record/{recordId}")
    public String recordPage(@PathVariable String memberKey, @PathVariable int recordId, Model model) {
        model.addAttribute("recordId", recordId);
        return memberView(memberKey, model, "record-details");
    }

    @GetMapping("/member/{memberKey}/add")
    public String addRecordPage(@PathVariable String memberKey, Model model) {
        model.addAttribute("formMode", "add");
        model.addAttribute("recordId", "");
        return memberView(memberKey, model, "record-form");
    }

    @GetMapping("/member/{memberKey}/edit/{recordId}")
    public String editRecordPage(@PathVariable String memberKey, @PathVariable int recordId, Model model) {
        model.addAttribute("formMode", "edit");
        model.addAttribute("recordId", recordId);
        return memberView(memberKey, model, "record-form");
    }

    private String memberView(String memberKey, Model model, String sharedView) {
        String key = memberKey.toLowerCase(Locale.ROOT);
        Member member = MEMBERS.get(key);
        if (member == null) {
            return "redirect:/";
        }
        String view = "members/" + member.file();
        model.addAttribute("memberKey", key);
        model.addAttribute("memberName", member.name());
        model.addAttribute("memberFile", member.file());
        if (!new ClassPathResource("templates/" + view + ".html").exists()
            || !new ClassPathResource("static/js/members/" + member.file() + ".js").exists()) {
            return "member-pending";
        }
        return sharedView == null ? view : sharedView;
    }
}

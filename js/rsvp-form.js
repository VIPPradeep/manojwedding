/**
 * RSVP Form Mailer
 * Submits guest RSVP responses via FormSubmit AJAX endpoint to
 * pradeep205.com@gmail.com with inline validation and status messages.
 *
 * Note: Must be served over http:// or https:// (not file://), and the
 * recipient email must be activated once via the confirmation email
 * FormSubmit sends on the first submission.
 */
(function () {
  "use strict";

  var RECIPIENT_ENDPOINT =
    "https://formsubmit.co/ajax/pradeep205.com@gmail.com";

  function showBox(box, message, isError) {
    if (!box) {
      if (isError) alert(message);
      return;
    }
    box.style.display = "block";
    box.style.padding = isError ? "12px" : "16px";
    box.style.borderRadius = isError ? "6px" : "8px";
    box.style.background = isError ? "#f9ece4" : "#f6ebd9";
    box.style.color = isError ? "#8b3d2b" : "#7d6332";
    box.style.border = isError ? "none" : "1px solid rgba(196, 160, 91, 0.5)";
    box.textContent = message;
  }

  function initRsvpForm() {
    var form = document.getElementById("form2684633703");
    if (!form) return;

    var successBox = form.querySelector(".js-successbox");
    var errorBox = form.querySelector(".js-errorbox-all");
    var submitBtn = form.querySelector("button[type='submit'], .t-submit");
    var attendanceChecks = form.querySelectorAll(
      "input.t-checkbox[type='checkbox']"
    );
    var hiddenAttendance = form.querySelector("input.t-checkboxes__hiddeninput");

    // Allow selecting only one attendance option at a time.
    attendanceChecks.forEach(function (checkbox) {
      checkbox.addEventListener("change", function () {
        if (checkbox.checked) {
          attendanceChecks.forEach(function (other) {
            if (other !== checkbox) other.checked = false;
          });
        }
        if (hiddenAttendance) {
          hiddenAttendance.value = checkbox.checked ? checkbox.value : "";
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameInput = form.querySelector("input[name='Your Full Name']");
      var guestsInput = form.querySelector(
        "input[name='Number of guests attending']"
      );

      var fullName = nameInput ? nameInput.value.trim() : "";
      var guests = guestsInput ? guestsInput.value.trim() : "";
      var attendance = Array.prototype.slice
        .call(attendanceChecks)
        .filter(function (c) {
          return c.checked;
        })
        .map(function (c) {
          return c.value;
        })
        .join(", ");

      if (errorBox) {
        errorBox.style.display = "none";
        errorBox.textContent = "";
      }

      if (!fullName || !attendance) {
        showBox(
          errorBox,
          "Please enter your full name and select whether you will attend.",
          true
        );
        return;
      }

      var originalLabel = submitBtn ? submitBtn.textContent : "Submit";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      var payload = {
        _subject: "New Wedding RSVP — V. Manoj & V. Yogalakshmi",
        _template: "table",
        _captcha: "false",
        "Guest Name": fullName,
        Attendance: attendance,
        "Number of Guests": guests || "1",
      };

      fetch(RECIPIENT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      })
        .then(function (response) {
          return response.json().then(function (data) {
            return { ok: response.ok, data: data };
          });
        })
        .then(function (result) {
          if (
            result.ok &&
            (result.data.success === "true" || result.data.success === true)
          ) {
            showBox(
              successBox,
              "Thank you, " +
                fullName +
                "! Your RSVP has been sent. We look forward to celebrating with you.",
              false
            );
            form.reset();
            if (hiddenAttendance) hiddenAttendance.value = "";
          } else {
            throw new Error(
              (result.data && result.data.message) ||
                "Could not send RSVP right now."
            );
          }
        })
        .catch(function (err) {
          var fallbackMsg =
            err && err.message
              ? err.message
              : "Sorry, we couldn't send your RSVP right now. Please try again in a moment.";
          showBox(errorBox, fallbackMsg, true);
          console.error("RSVP submit error:", err);
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel;
          }
        });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRsvpForm);
  } else {
    initRsvpForm();
  }
})();

$(document).ready(function () {
  // Show loading spinner on profile page
  if (window.location.pathname.includes('/profile')) {
    showLoadingSpinner();
  }

  // Render thông tin user nếu đã đăng nhập
  $.ajax({
    type: 'GET',
    url: '/users/me',
    dataType: 'json',
    contentType: 'application/json; charset=utf-8',
    beforeSend: function (xhr) {
      if (localStorage.token) {
        xhr.setRequestHeader('Authorization', 'Bearer ' + localStorage.token);
      }
    },
    success: function (data) {
      $('#profile').html(data.fullName || 'User');
      $('#userEmail').html(data.email || 'user@example.com');

      // Handle avatar display
      if (data.images && data.images.trim() !== '') {
        $('#images').attr('src', data.images).show();
        $('#avatarPlaceholder').hide();
      } else {
        $('#images').hide();
        $('#avatarPlaceholder').show();
      }

      // Hide loading spinner
      hideLoadingSpinner();
    },
    error: function () {
      // chưa đăng nhập -> im lặng trang login
      hideLoadingSpinner();
    },
  });

  // Login with enhanced UI feedback
  $('#Login').click(function () {
    var email = $('#email').val();
    var password = $('#password').val();

    // Basic validation
    if (!email || !password) {
      showErrorMessage('Please fill in all fields');
      return;
    }

    // Show loading state
    var $btn = $(this);
    var originalText = $btn.html();
    $btn.html('<i class="fas fa-spinner fa-spin"></i> Signing In...');
    $btn.prop('disabled', true);

    var payload = JSON.stringify({
      email: email,
      password: password,
    });

    $.ajax({
      type: 'POST',
      url: '/auth/login',
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      data: payload,
      success: function (res) {
        localStorage.token = res.token;
        // Add success animation
        $btn.html('<i class="fas fa-check"></i> Success!');
        setTimeout(function () {
          window.location.href = '/user/profile';
        }, 1000);
      },
      error: function (xhr) {
        // Reset button state
        $btn.html(originalText);
        $btn.prop('disabled', false);

        // Show error message
        if (xhr.status === 401) {
          showErrorMessage('Invalid email or password');
        } else if (xhr.status === 400) {
          showErrorMessage('Please check your input');
        } else {
          showErrorMessage('Login failed. Please try again.');
        }
      },
    });
  });

  // Logout with confirmation
  $('#logout').click(function () {
    if (confirm('Are you sure you want to logout?')) {
      // Add logout animation
      $(this).html('<i class="fas fa-spinner fa-spin"></i> Logging out...');
      $(this).prop('disabled', true);

      setTimeout(function () {
        localStorage.clear();
        window.location.href = '/login';
      }, 1000);
    }
  });

  // Refresh profile functionality
  $('#refreshProfile').click(function () {
    var $btn = $(this);
    var originalText = $btn.html();

    $btn.html('<i class="fas fa-spinner fa-spin"></i> Refreshing...');
    $btn.prop('disabled', true);

    showLoadingSpinner();

    $.ajax({
      type: 'GET',
      url: '/users/me',
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      beforeSend: function (xhr) {
        if (localStorage.token) {
          xhr.setRequestHeader('Authorization', 'Bearer ' + localStorage.token);
        }
      },
      success: function (data) {
        $('#profile').html(data.fullName || 'User');
        $('#userEmail').html(data.email || 'user@example.com');

        // Handle avatar display
        if (data.images && data.images.trim() !== '') {
          $('#images').attr('src', data.images).show();
          $('#avatarPlaceholder').hide();
        } else {
          $('#images').hide();
          $('#avatarPlaceholder').show();
        }

        hideLoadingSpinner();
        $btn.html('<i class="fas fa-check"></i> Refreshed!');
        setTimeout(function () {
          $btn.html(originalText);
          $btn.prop('disabled', false);
        }, 2000);
      },
      error: function () {
        hideLoadingSpinner();
        $btn.html('<i class="fas fa-exclamation-triangle"></i> Error');
        setTimeout(function () {
          $btn.html(originalText);
          $btn.prop('disabled', false);
        }, 2000);
      },
    });
  });

  // Helper functions
  function showLoadingSpinner() {
    $('#loadingSpinner').show();
  }

  function hideLoadingSpinner() {
    $('#loadingSpinner').hide();
  }

  function showErrorMessage(message) {
    $('#errorMessage').text(message).show();
    setTimeout(function () {
      $('#errorMessage').fadeOut();
    }, 5000);
  }

  // Add smooth scrolling for better UX
  $('html').css('scroll-behavior', 'smooth');

  // Add enter key support for login form
  $('#email, #password').keypress(function (e) {
    if (e.which === 13) {
      $('#Login').click();
    }
  });

  // Add input focus effects
  $('.form-control')
    .focus(function () {
      $(this).parent().addClass('focused');
    })
    .blur(function () {
      if ($(this).val() === '') {
        $(this).parent().removeClass('focused');
      }
    });

  // Add typing animation for profile name
  function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.html('');
    function type() {
      if (i < text.length) {
        element.html(element.html() + text.charAt(i));
        i++;
        setTimeout(type, speed);
      }
    }
    type();
  }

  // Apply typing animation to profile name if on profile page
  if (window.location.pathname.includes('/profile')) {
    setTimeout(function () {
      var profileName = $('#profile').text();
      if (profileName && profileName !== 'Loading...') {
        typeWriter($('#profile'), profileName, 150);
      }
    }, 1000);
  }
});

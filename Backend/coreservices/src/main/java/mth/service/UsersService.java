package mth.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import mth.models.Users;
import mth.repository.UsersRepository;

@Service
public class UsersService {

    public static final int ROLE_ADMIN = 1;
    public static final int ROLE_ORGANIZER = 2;
    public static final int ROLE_PARTICIPANT = 3;

    public static final int STATUS_PENDING = 0;
    public static final int STATUS_ACTIVE = 1;
    public static final int STATUS_BLOCKED = 2;

    @Autowired
    UsersRepository UR;

    @Autowired
    JwtService JWT;

    public Object signup(Users U) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (isBlank(U.getFullname()) || isBlank(U.getEmail()) || isBlank(U.getPassword())) {
                response.put("code", 400);
                response.put("message", "Full name, email, and password are required.");
                return response;
            }

            Object id = UR.checkByEmail(U.getEmail().trim().toLowerCase());
            if (id != null) {
                response.put("code", 501);
                response.put("message", "Email ID already registered");
                return response;
            }

            U.setEmail(U.getEmail().trim().toLowerCase());
            U.setRole(normalizeSignupRole(U.getRole()));
            U.setStatus(U.getRole() == ROLE_ORGANIZER ? STATUS_PENDING : STATUS_ACTIVE);
            U.setPassword(hashPassword(U.getPassword()));
            UR.save(U);

            response.put("code", 200);
            response.put("message", U.getRole() == ROLE_ORGANIZER
                    ? "Organizer account created and pending admin approval."
                    : "User account has been created.");
            response.put("role", U.getRole());
            response.put("status", U.getStatus());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object signin(Map<String, Object> data) {
        Map<String, Object> response = new HashMap<>();
        try {
            Object usernameObj = data.get("username");
            Object passwordObj = data.get("password");

            if (usernameObj == null || passwordObj == null) {
                response.put("code", 400);
                response.put("message", "Username and password are required");
                return response;
            }

            String username = usernameObj.toString().trim().toLowerCase();
            String password = passwordObj.toString();
            Users user = UR.findUserByEmail(username);

            if (user == null || !passwordMatches(password, user.getPassword())) {
                response.put("code", 404);
                response.put("message", "Invalid Credentials!");
                return response;
            }

            if (user.getStatus() == STATUS_PENDING) {
                response.put("code", 403);
                response.put("message", "Account is pending admin approval.");
                return response;
            }

            if (user.getStatus() == STATUS_BLOCKED) {
                response.put("code", 403);
                response.put("message", "Account is blocked.");
                return response;
            }

            if (!isSha256(user.getPassword())) {
                user.setPassword(hashPassword(password));
                UR.save(user);
            }

            response.put("code", 200);
            response.put("jwt", JWT.generateJWT(username, user.getRole()));
            response.put("role", user.getRole());
            response.put("rolename", roleName(user.getRole()));
            response.put("status", user.getStatus());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object uinfo(String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            Users U = currentUser(token);
            List<Object> menuList = UR.getMenus(Long.valueOf(U.getRole()));

            response.put("code", 200);
            response.put("fullname", U.getFullname());
            response.put("email", U.getEmail());
            response.put("role", U.getRole());
            response.put("rolename", roleName(U.getRole()));
            response.put("status", U.getStatus());
            response.put("menulist", menuList);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object getProfile(String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = JWT.validateJWT(token);
            String email = (String) payload.get("username");
            Object user = UR.profileByEmail(email);

            response.put("code", 200);
            response.put("user", user);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object updateProfile(Users U, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            Users existing = currentUser(token);
            if (isBlank(U.getFullname()) || isBlank(U.getEmail())) {
                response.put("code", 400);
                response.put("message", "Full name and email are required.");
                return response;
            }

            String newEmail = U.getEmail().trim().toLowerCase();
            Users emailOwner = UR.findUserByEmail(newEmail);
            if (emailOwner != null && emailOwner.getId() != existing.getId()) {
                response.put("code", 409);
                response.put("message", "Email ID already registered");
                return response;
            }

            existing.setFullname(U.getFullname().trim());
            existing.setPhone(U.getPhone());
            existing.setEmail(newEmail);
            if (!isBlank(U.getPassword())) {
                existing.setPassword(hashPassword(U.getPassword()));
            }

            UR.save(existing);
            response.put("code", 200);
            response.put("message", "Profile updated successfully.");
            response.put("jwt", JWT.generateJWT(existing.getEmail(), existing.getRole()));
            response.put("user", existing);
            response.put("role", existing.getRole());
            response.put("rolename", roleName(existing.getRole()));
            response.put("status", existing.getStatus());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }
	
	public Object getAllusers(int page, int size, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            requireAdmin(token);
            Pageable pageable = PageRequest.of(page - 1, size);
            Page<Users> users = UR.findAll(pageable);

            response.put("code", 200);
            response.put("page", page);
            response.put("size", size);
            response.put("totalpages", users.getTotalPages());
            response.put("users", users.getContent());
        } catch (Exception e) {
            response.put("code", 403);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object saveUser(Users U, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            requireAdmin(token);
            Users existing = U.getId() > 0 ? UR.findById(U.getId()).orElse(null) : null;
            if (existing == null && U.getId() > 0) {
                response.put("code", 404);
                response.put("message", "User not found.");
                return response;
            }

            Users target = existing == null ? U : existing;
            target.setFullname(U.getFullname());
            target.setPhone(U.getPhone());
            target.setEmail(U.getEmail().trim().toLowerCase());
            target.setRole(normalizeRole(U.getRole()));
            target.setStatus(normalizeStatus(U.getStatus()));
            if (!isBlank(U.getPassword())) {
                target.setPassword(hashPassword(U.getPassword()));
            }

            UR.save(target);
            response.put("code", 200);
            response.put("message", "User saved successfully.");
            response.put("user", target);
        } catch (Exception e) {
            response.put("code", 403);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object approveOrganizer(long id, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            requireAdmin(token);
            Users user = UR.findById(id).orElse(null);
            if (user == null) {
                response.put("code", 404);
                response.put("message", "User not found.");
                return response;
            }
            if (user.getRole() != ROLE_ORGANIZER) {
                response.put("code", 400);
                response.put("message", "Only organizer accounts can be approved.");
                return response;
            }
            user.setStatus(STATUS_ACTIVE);
            UR.save(user);
            response.put("code", 200);
            response.put("message", "Organizer approved.");
        } catch (Exception e) {
            response.put("code", 403);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object deleteUser(long id, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            Users admin = requireAdmin(token);
            if (admin.getId() == id) {
                response.put("code", 400);
                response.put("message", "Admin cannot delete their own account.");
                return response;
            }
            if (!UR.existsById(id)) {
                response.put("code", 404);
                response.put("message", "User not found.");
                return response;
            }
            UR.deleteById(id);
            response.put("code", 200);
            response.put("message", "User deleted successfully.");
        } catch (Exception e) {
            response.put("code", 403);
            response.put("message", e.getMessage());
        }
        return response;
    }

    public Object getUser(long id, String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            requireAdmin(token);
            Users user = UR.findById(id).orElse(null);
            if (user == null) {
                response.put("code", 404);
                response.put("message", "User not found.");
                return response;
            }
            response.put("code", 200);
            response.put("user", user);
        } catch (Exception e) {
            response.put("code", 403);
            response.put("message", e.getMessage());
        }
        return response;
    }

    private Users currentUser(String token) throws Exception {
        Map<String, Object> payload = JWT.validateJWT(token);
        String email = (String) payload.get("username");
        Users user = UR.findUserByEmail(email);
        if (user == null) {
            throw new Exception("User not found.");
        }
        return user;
    }

    private Users requireAdmin(String token) throws Exception {
        Users user = currentUser(token);
        if (user.getRole() != ROLE_ADMIN || user.getStatus() != STATUS_ACTIVE) {
            throw new Exception("Admin access required.");
        }
        return user;
    }

    private int normalizeSignupRole(int role) {
        if (role == ROLE_ADMIN || role == ROLE_ORGANIZER || role == ROLE_PARTICIPANT) {
            return role;
        }
        return ROLE_PARTICIPANT;
    }

    private int normalizeRole(int role) {
        return normalizeSignupRole(role);
    }

    private int normalizeStatus(int status) {
        if (status == STATUS_PENDING || status == STATUS_ACTIVE || status == STATUS_BLOCKED) {
            return status;
        }
        return STATUS_ACTIVE;
    }

    private String roleName(int role) {
        return switch (role) {
            case ROLE_ADMIN -> "Admin";
            case ROLE_ORGANIZER -> "Event Organizer";
            default -> "Participant/User";
        };
    }

    private boolean passwordMatches(String rawPassword, String storedPassword) throws Exception {
        if (storedPassword == null) {
            return false;
        }
        if (isSha256(storedPassword)) {
            return storedPassword.equals(hashPassword(rawPassword));
        }
        return storedPassword.equals(rawPassword);
    }

    private String hashPassword(String password) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
        StringBuilder hex = new StringBuilder();
        for (byte b : hash) {
            hex.append(String.format("%02x", b));
        }
        return hex.toString();
    }

    private boolean isSha256(String value) {
        return value != null && value.matches("^[a-fA-F0-9]{64}$");
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}

package mth.models;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Table
@Entity
public class Users {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    
	 long id;
	 String fullname;
	 String phone;
 @Column(unique = true)
	 String email;
 @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
	 String password;
	 int role;
	 int status;
	 public long getId() {
	  return id;
	 }
	 public void setId(long id) {
	  this.id = id;
	 }
	 public String getFullname() {
	  return fullname;
	 }
	 public void setFullname(String fullname) {
	  this.fullname = fullname;
	 }
	 public String getPhone() {
	  return phone;
	 }
	 public void setPhone(String phone) {
	  this.phone = phone;
	 }
	 public String getEmail() {
	  return email;
	 }
	 public void setEmail(String email) {
	  this.email = email;
	 }
	 public String getPassword() {
	  return password;
	 }
	 public void setPassword(String password) {
	  this.password = password;
	 }
	 public int getRole() {
	  return role;
	 }
	 public void setRole(int role) {
	  this.role = role;
	 }
	 public int getStatus() {
	  return status;
	 }
	 public void setStatus(int status) {
	  this.status = status;
	 }
	 
}

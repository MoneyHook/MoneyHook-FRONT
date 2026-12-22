# frozen_string_literal: true

require "minitest/autorun"
require "yaml"

class OpenApiContractTest < Minitest::Test
  SPEC_PATH = File.expand_path("openapi.yaml", __dir__)
  HTTP_METHODS = %w[get post put patch delete options head trace].freeze
  V1_OPERATIONS = {
    "/api/v1/transactions" => %w[get post],
    "/api/v1/transactions/{transactionId}" => %w[get patch delete],
    "/api/v1/analytics/overview" => %w[get],
    "/api/v1/analytics/categories" => %w[get],
    "/api/v1/analytics/fixed" => %w[get],
    "/api/v1/analytics/payments" => %w[get],
    "/api/v1/savings" => %w[get post],
    "/api/v1/savings/{id}" => %w[put delete],
    "/api/v1/budget" => %w[get put],
    "/api/v1/settings" => %w[get patch],
    "/api/v1/households" => %w[get post],
    "/api/v1/households/{householdId}" => %w[get patch],
    "/api/v1/households/{householdId}/members" => %w[get],
    "/api/v1/households/{householdId}/members/me" => %w[patch],
    "/api/v1/households/{householdId}/admin-transfer" => %w[post],
    "/api/v1/households/{householdId}/leave" => %w[post],
    "/api/v1/households/{householdId}/archive" => %w[post],
    "/api/v1/households/{householdId}/members/{memberId}" => %w[delete],
    "/api/v1/households/{householdId}/invitations" => %w[get post],
    "/api/v1/households/{householdId}/invitations/{invitationId}/reissue" => %w[post],
    "/api/v1/households/{householdId}/invitations/{invitationId}" => %w[delete],
    "/api/v1/household-invitations/preview" => %w[post],
    "/api/v1/household-invitations/accept" => %w[post],
    "/api/v1/households/{householdId}/entries" => %w[get],
    "/api/v1/households/{householdId}/entries/{entryId}" => %w[get],
    "/api/v1/households/{householdId}/entries/{entryId}/corrections" => %w[post],
    "/api/v1/households/{householdId}/own-transactions" => %w[post],
    "/api/v1/households/{householdId}/proxy-transactions" => %w[post],
    "/api/v1/households/{householdId}/proxy-transactions/{entryId}" => %w[patch delete],
    "/api/v1/households/{householdId}/shares/bulk" => %w[post],
    "/api/v1/households/{householdId}/shares/bulk-unshare" => %w[post],
    "/api/v1/households/{householdId}/shares/{transactionId}" => %w[get put delete],
    "/api/v1/households/{householdId}/payments" => %w[get post],
    "/api/v1/households/{householdId}/payments/{referenceId}" => %w[patch],
    "/api/v1/households/{householdId}/categories" => %w[get],
    "/api/v1/households/{householdId}/subcategories" => %w[post],
    "/api/v1/households/{householdId}/subcategories/{referenceId}" => %w[patch],
    "/api/v1/households/{householdId}/analytics/{group}" => %w[get],
    "/api/v1/households/{householdId}/duplicate-candidates" => %w[get]
  }.freeze

  def setup
    @spec = YAML.safe_load_file(SPEC_PATH, aliases: true)
  end

  def test_bulk_sharing_contract
    schema = @spec.dig("components", "schemas", "HouseholdBulkSharingInput")
    assert_equal ["transaction_ids"], schema.fetch("required")
    assert_equal false, schema.fetch("additionalProperties")
    ids = schema.dig("properties", "transaction_ids")
    assert_equal 1, ids.fetch("minItems")
    assert_equal 1000, ids.fetch("maxItems")
    assert_equal({"$ref" => "#/components/schemas/Identifier"}, ids.fetch("items"))
    %w[bulk bulk-unshare].each do |suffix|
      operation = @spec.dig("paths", "/api/v1/households/{householdId}/shares/#{suffix}", "post")
      assert_equal({"$ref" => "#/components/schemas/HouseholdBulkSharingInput"}, operation.dig("requestBody", "content", "application/json", "schema"))
      assert_equal({"$ref" => "#/components/schemas/HouseholdBulkSharingResponse"}, operation.dig("responses", "200", "content", "application/json", "schema"))
    end
    result = @spec.dig("components", "schemas", "HouseholdBulkSharingResult")
    assert_equal %w[transaction_id outcome], result.fetch("required")
    assert_equal %w[shared already-shared unshared already-unshared failed], result.dig("properties", "outcome", "enum")
  end

  def test_local_references_resolve
    references = collect_references(@spec)
    unresolved = references.reject { |reference| resolve_reference(reference) }

    assert_empty unresolved
  end

  def test_operation_ids_are_present_and_unique
    operations = all_operations
    operation_ids = operations.map { |operation| operation.fetch("operationId") }

    assert_equal operations.length, operation_ids.uniq.length
  end

  def test_v1_operation_set_is_complete
    actual = @spec.fetch("paths").each_with_object({}) do |(path, path_item), result|
      next unless path.start_with?("/api/v1/")

      result[path] = path_item.keys & HTTP_METHODS
    end

    assert_equal V1_OPERATIONS, actual
    assert_equal 53, actual.values.sum(&:length)
  end

  def test_v1_operations_require_bearer_auth_and_declare_common_errors
    all_operations.select { |operation| operation.fetch("path").start_with?("/api/v1/") }.each do |operation|
      assert_equal [{"BearerAuth" => []}], operation.fetch("security"), operation.fetch("operationId")

      responses = operation.fetch("responses")
      assert responses.key?("401"), "#{operation.fetch('operationId')} must declare 401"
      assert responses.key?("500"), "#{operation.fetch('operationId')} must declare 500"
    end
  end

  def test_all_business_operations_require_firebase_bearer_auth
    all_operations.each do |operation|
      next if ["/", "/api/job/daily"].include?(operation.fetch("path"))

      assert_equal [{"BearerAuth" => []}], operation.fetch("security"), operation.fetch("operationId")
      responses = operation.fetch("responses")
      %w[401 409 500].each do |status|
        assert responses.key?(status), "#{operation.fetch('operationId')} must declare #{status}"
      end
    end
  end

  def test_daily_job_requires_scheduler_oidc_auth
    operation = @spec.dig("paths", "/api/job/daily", "post")

    assert_equal [{"SchedulerOidcAuth" => []}], operation.fetch("security")
    assert_equal({"$ref" => "#/components/responses/SchedulerUnauthorized"}, operation.fetch("responses").fetch("401"))
    refute operation.fetch("responses").key?("409")
    assert_equal 2, operation.dig("responses", "403", "content", "application/json", "schema", "oneOf").length
    assert @spec.fetch("components").fetch("securitySchemes").key?("SchedulerOidcAuth")
  end

  def test_legacy_authentication_contract_is_removed
    refute @spec.fetch("paths").key?("/api/user/googleSignIn")
    refute @spec.fetch("components").fetch("securitySchemes").key?("AuthorizationValue")
    refute @spec.fetch("components").fetch("schemas").key?("GoogleSignInRequest")
  end

  def test_transaction_resource_is_closed_and_complete
    schema = @spec.dig("components", "schemas", "V1TransactionResource")
    expected_fields = %w[
      transaction_id transaction_date transaction_time transaction_name amount sign signed_amount
      category_id category_name sub_category_id sub_category_name fixed_flg payment_id payment_name
    ]

    assert_equal false, schema.fetch("additionalProperties")
    assert_equal expected_fields.sort, schema.fetch("required").sort
    assert_equal (expected_fields + %w[version shared]).sort, schema.fetch("properties").keys.sort
  end

  def test_v1_create_transaction_accepts_exactly_one_subcategory_reference_shape
    create_request = @spec.dig("paths", "/api/v1/transactions", "post", "requestBody", "content", "application/json", "schema")
    update_request = @spec.dig("paths", "/api/v1/transactions/{transactionId}", "patch", "requestBody", "content", "application/json", "schema")
    create_input = @spec.dig("components", "schemas", "V1TransactionCreateInput")
    update_input = @spec.dig("components", "schemas", "V1TransactionInput")

    assert_equal({"$ref" => "#/components/schemas/V1TransactionCreateRequest"}, create_request)
    assert_equal({"$ref" => "#/components/schemas/V1TransactionRequest"}, update_request)
    refute_includes create_input.fetch("required"), "sub_category_id"
    assert_includes create_input.fetch("properties"), "sub_category_name"
    assert_includes update_input.fetch("required"), "sub_category_id"
    refute_includes update_input.fetch("properties"), "sub_category_name"
  end

  def test_out_of_scope_features_are_not_added_to_v1_contract
    schemas = @spec.fetch("components").fetch("schemas").select { |name, _| name.start_with?("V1") }
    savings = schemas.fetch("V1SavingsInput")
    assert_equal 500, savings.dig("properties", "memo", "maxLength")
    schemas["V1SavingsInput"] = savings.merge("properties" => savings.fetch("properties").except("memo"))
    v1_document = {
      "paths" => @spec.fetch("paths").select { |path, _| path.start_with?("/api/v1/") },
      "schemas" => schemas
    }.to_s.downcase

    %w[notification memo pagination page_size frequent_category].each do |feature|
      refute_includes v1_document, feature
    end
  end

  private

  def all_operations
    @spec.fetch("paths").flat_map do |path, path_item|
      path_item.filter_map do |method, operation|
        next unless HTTP_METHODS.include?(method)

        operation.merge("path" => path, "method" => method)
      end
    end
  end

  def collect_references(value, references = [])
    case value
    when Hash
      value.each do |key, child|
        references << child if key == "$ref" && child.start_with?("#/")
        collect_references(child, references)
      end
    when Array
      value.each { |child| collect_references(child, references) }
    end
    references
  end

  def resolve_reference(reference)
    reference.delete_prefix("#/").split("/").reduce(@spec) do |value, token|
      break unless value.is_a?(Hash)

      value[token.gsub("~1", "/").gsub("~0", "~")]
    end
  end
end

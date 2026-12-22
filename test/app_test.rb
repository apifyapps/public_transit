ENV["APP_ENV"] = "test"

require "minitest/autorun"
require "rack/test"
require_relative "../app"

class AppTest < Minitest::Test
  include Rack::Test::Methods

  def app
    Rack::Lint.new(Transit)
  end

  def test_index_renders_the_route_finder
    get "/"

    assert_equal 200, last_response.status
    assert_includes last_response.content_type, "text/html"
    body = last_response.body
    assert_includes body, 'id="from"'
    assert_includes body, 'id="to"'
    assert_includes body, 'id="find-route"'
    assert_includes body, 'list="stops"'
    assert_includes body, '<datalist id="stops">'
    assert_includes body, "/javascripts/app.js"
    assert_includes body, "/stylesheets/styles.css"
  end
end

class MockRoutesTest < Minitest::Test
  include Rack::Test::Methods

  def app
    Rack::Lint.new(Transit)
  end

  def teardown
    ENV.delete("MOCK_ROUTES")
    ENV.delete("ROUTES_URL")
  end

  def test_page_uses_live_api_by_default
    get "/"
    assert_includes last_response.body, 'data-routes-url="http://apify.heroku.com/api/chennai_bus_routes.json"'
  end

  def test_page_uses_mock_with_query_param
    get "/?mock=1"
    assert_includes last_response.body, 'data-routes-url="/mock/chennai_bus_routes.json"'
  end

  def test_page_uses_mock_with_env
    ENV["MOCK_ROUTES"] = "1"
    get "/"
    assert_includes last_response.body, 'data-routes-url="/mock/chennai_bus_routes.json"'
  end

  def test_page_uses_routes_url_env
    ENV["ROUTES_URL"] = "https://example.org/routes.json"
    get "/"
    assert_includes last_response.body, 'data-routes-url="https://example.org/routes.json"'
  end

  def test_mock_routes_as_json
    get "/mock/chennai_bus_routes.json"
    assert_equal 200, last_response.status
    assert_includes last_response.content_type, "application/json"
    routes = JSON.parse(last_response.body)
    assert_equal 20, routes.length
    routes.each { |route| assert_equal %w[end route start via], route.keys.sort }
  end

  def test_mock_routes_as_jsonp_string_like_apify
    get "/mock/chennai_bus_routes.json", callback: "jQuery123_456"
    assert_equal 200, last_response.status
    assert_includes last_response.content_type, "text/javascript"
    match = last_response.body.match(/\AjQuery123_456\((.*)\);\z/m)
    assert match, "expected a JSONP call"
    routes = JSON.parse(JSON.parse(match[1]))
    assert_equal "1", routes.first["route"]
  end

  def test_mock_routes_rejects_unsafe_callback
    get "/mock/chennai_bus_routes.json", callback: "alert(1)//"
    assert_equal 400, last_response.status
  end
end

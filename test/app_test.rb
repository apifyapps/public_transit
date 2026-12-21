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
